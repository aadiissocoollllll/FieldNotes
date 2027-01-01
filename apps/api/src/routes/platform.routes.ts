import { ArticleFormat, ArticleStatus, ContentType, ContentVisibility, EditorialSection, FileScanState, MemberRole, MediaPurpose, PublicationKind, SubmissionStatus } from "../generated/prisma/client";
import { Router } from "express";
import { z } from "zod";
import { database } from "../config/database";
import { decrypt, encrypt } from "../config/encryption";
import { getNotificationsQueue } from "../config/queue";
import { authenticate } from "../middleware/authenticate";
import { asyncHandler, HttpError } from "../middleware/errors";
import { requireInvestigationAccess, requirePublicationRole } from "../services/access";
import { EDITORIAL_CONTENT_TYPES, RESEARCH_CONTENT_TYPES, buildPublicArticleWhere } from "../services/discovery";
import { slugify } from "../services/slug";
import { editorialSections } from "../services/taxonomy";
import { sanitizeArticleBody, sanitizeArticleMetadata } from "../services/sanitize";
import { articleSlugBase, articleTitleSchema, hasArticleTitle } from "../services/article-title";
import { env } from "../config/env";
import { sendEditorialEmail } from "../services/auth-email";
import { documentSearchTokens, documentSearchWords } from "../services/document-search";
import { authRateLimit } from "../config/auth-rate-limit";

export const platformRoutes = Router();

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function isUuid(value: string): boolean {
  return UUID_RE.test(value);
}
function parseUuidParam(value: string, label = "Identifier"): string {
  if (!isUuid(value)) throw new HttpError(400, `${label} must be a valid UUID`);
  return value;
}
const messageCreateSchema = z.union([
  z.object({
    e2eCiphertext: z.string().min(1).max(32_000),
    e2eNonce: z.string().min(1).max(512),
    e2eAlgorithm: z.literal("AES-GCM").default("AES-GCM")
  }),
  z.object({
    body: z.string().trim().min(1).max(5000)
  })
]);
function serializeMessageRecord<T extends { bodyCipher: string; e2eCiphertext?: string; e2eNonce?: string; e2eAlgorithm?: string }>(record: T) {
  const { bodyCipher, e2eCiphertext = "", e2eNonce = "", e2eAlgorithm = "", ...rest } = record;
  return {
    ...rest,
    body: e2eCiphertext ? "" : decrypt(bodyCipher),
    e2eCiphertext,
    e2eNonce,
    e2eAlgorithm
  };
}
function xmlEscape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");
}
function formatBibtex(article: { id: string; title: string; publishedAt: Date | null; slug: string; author: { name: string }; publication: { name: string; slug: string } | null }): string {
  const year = article.publishedAt ? article.publishedAt.getUTCFullYear() : new Date().getUTCFullYear();
  const key = `${slugify(article.author.name).split("-")[0] || "thanatos"}${year}${slugify(article.title).split("-")[0] || "doc"}`;
  const url = article.publication
    ? `${env.WEB_ORIGIN}/article/${article.publication.slug}/${article.slug}`
    : `${env.WEB_ORIGIN}/articles/${article.slug}`;
  return [
    `@article{${key},`,
    `  author = {${article.author.name}},`,
    `  title = {${article.title}},`,
    article.publication ? `  journal = {${article.publication.name}},` : `  journal = {THANATOS},`,
    `  year = {${year}},`,
    `  url = {${url}}`,
    `}`
  ].join("\n");
}
function formatRis(article: { title: string; publishedAt: Date | null; slug: string; author: { name: string }; publication: { name: string; slug: string } | null }): string {
  const year = article.publishedAt ? article.publishedAt.getUTCFullYear() : new Date().getUTCFullYear();
  const url = article.publication
    ? `${env.WEB_ORIGIN}/article/${article.publication.slug}/${article.slug}`
    : `${env.WEB_ORIGIN}/articles/${article.slug}`;
  return [
    "TY  - ELEC",
    `TI  - ${article.title}`,
    `AU  - ${article.author.name}`,
    `JO  - ${article.publication?.name || "THANATOS"}`,
    `PY  - ${year}`,
    `UR  - ${url}`,
    "ER  - "
  ].join("\n");
}
async function persistAuthorFollow(followerId: string, author: { id: string; name: string; username: string }): Promise<void> {
  await database.$transaction(async (tx) => {
    const result = await tx.authorFollow.createMany({
      data: { followerId, authorId: author.id },
      skipDuplicates: true
    });
    if (result.count > 0) {
      const recipient = await tx.user.findUnique({
        where: { id: author.id },
        select: { inAppNotifications: true }
      });
      if (recipient?.inAppNotifications) {
        await tx.notification.create({
          data: {
            userId: author.id,
            type: "NEW_FOLLOWER",
            title: "You have a new follower",
            body: author.name,
            href: `/authors/${author.username}`
          }
        });
      }
    }
  });
}
async function persistPublicationFollow(
  followerId: string,
  publication: { id: string; name: string; slug: string; createdById: string }
): Promise<void> {
  await database.$transaction(async (tx) => {
    const result = await tx.publicationFollow.createMany({
      data: { userId: followerId, publicationId: publication.id },
      skipDuplicates: true
    });
    if (result.count > 0 && publication.createdById !== followerId) {
      const recipient = await tx.user.findUnique({
        where: { id: publication.createdById },
        select: { inAppNotifications: true }
      });
      if (recipient?.inAppNotifications) {
        await tx.notification.create({
          data: {
            userId: publication.createdById,
            type: "PUBLICATION_FOLLOW",
            title: "A reader followed your publication",
            body: publication.name,
            href: `/publications/${publication.slug}`
          }
        });
      }
    }
  });
}

platformRoutes.post("/internal/scheduled/:id/publish", asyncHandler(async (request, response) => {
  const secret = request.get("x-thanatos-job-secret");
  if (!secret || secret !== env.JWT_SECRET) throw new HttpError(403, "Invalid job secret");
  const article = await database.article.findFirst({
    where: { id: request.params.id },
    select: { id: true, title: true, subtitle: true, excerpt: true, bodyCipher: true, authorId: true, publicationId: true, scheduledAt: true, status: true }
  });
  if (!article) throw new HttpError(404, "Scheduled article not found");
  if (article.status === ArticleStatus.PUBLISHED) {
    response.status(200).json({ published: true, alreadyPublished: true });
    return;
  }
  if (article.status !== ArticleStatus.SCHEDULED) {
    throw new HttpError(409, "Article is not in scheduled state");
  }
  if (!article.scheduledAt || article.scheduledAt.getTime() > Date.now()) {
    throw new HttpError(409, "Scheduled publication time has not arrived");
  }
  await database.$transaction(async (tx) => {
    await tx.article.update({
      where: { id: article.id },
      data: { status: ArticleStatus.PUBLISHED, publishedAt: new Date(), scheduledAt: null }
    });
    await tx.submission.updateMany({
      where: { articleId: article.id, status: SubmissionStatus.APPROVED },
      data: { status: SubmissionStatus.PUBLISHED }
    });
    await tx.articleVersion.create({
      data: {
        articleId: article.id,
        authorId: article.authorId,
        title: article.title,
        subtitle: article.subtitle,
        excerpt: article.excerpt,
        bodyCipher: article.bodyCipher
      }
    });
    await tx.feedEventOutbox.create({
      data: {
        eventType: "article.published",
        payload: { articleId: article.id, authorId: article.authorId, publicationId: article.publicationId }
      }
    });
  });
  response.status(200).json({ published: true });
}));

platformRoutes.get("/internal/feed-events", asyncHandler(async (request, response) => {
  const secret = request.get("x-thanatos-job-secret");
  if (!secret || secret !== env.JWT_SECRET) throw new HttpError(403, "Invalid job secret");
  const input = z.object({ limit: z.coerce.number().int().min(1).max(100).default(50) }).parse(request.query);
  const events = await database.feedEventOutbox.findMany({
    where: { publishedAt: null },
    orderBy: { createdAt: "asc" },
    take: input.limit,
    select: { id: true, eventType: true, payload: true, createdAt: true }
  });
  response.json({ events });
}));

platformRoutes.post("/internal/feed-events/:id/ack", asyncHandler(async (request, response) => {
  const secret = request.get("x-thanatos-job-secret");
  if (!secret || secret !== env.JWT_SECRET) throw new HttpError(403, "Invalid job secret");
  const id = z.string().uuid().parse(request.params.id);
  await database.feedEventOutbox.updateMany({
    where: { id, publishedAt: null },
    data: { publishedAt: new Date(), publishAttempts: { increment: 1 }, lastError: "" }
  });
  response.status(204).end();
}));

platformRoutes.get("/public/articles", asyncHandler(async (request, response) => {
  const input = z.object({
    q: z.string().trim().max(100).optional(),
    section: z.nativeEnum(EditorialSection).optional(),
    format: z.nativeEnum(ArticleFormat).optional(),
    projectId: z.string().uuid().nullable().optional(),
    contentType: z.nativeEnum(ContentType).optional(),
    topic: z.string().trim().min(1).max(80).optional(),
    publication: z.string().trim().min(1).max(100).optional(),
    author: z.string().trim().min(1).max(30).optional(),
    since: z.enum(["7d", "30d", "365d"]).optional(),
    tab: z.enum(["research", "editorial"]).optional(),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12)
  }).parse(request.query);
  const baseWhere = buildPublicArticleWhere(input);
  const where = input.tab
    ? { ...baseWhere, contentType: { in: input.tab === "research" ? RESEARCH_CONTENT_TYPES : EDITORIAL_CONTENT_TYPES } }
    : baseWhere;
  const [articles, total] = await Promise.all([
    database.article.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      select: {
        id: true, title: true, slug: true, subtitle: true, excerpt: true, publishedAt: true, section: true, format: true, contentType: true, typeMetadata: true,
        author: { select: { name: true, username: true, avatarUrl: true } },
        publication: { select: { name: true, slug: true } },
        topics: { select: { topic: { select: { name: true, slug: true } } } },
        _count: {
          select: {
            likes: true,
            reposts: true,
            comments: { where: { deletedAt: null } }
          }
        },
        mediaAssets: {
          where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true }
        }
      }
    }),
    database.article.count({ where })
  ]);
  response.json({
    articles: articles.map(({ mediaAssets, ...article }) => ({
      ...article,
      coverImageId: mediaAssets[0]?.id ?? null
    })),
    pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) }
  });
}));

platformRoutes.get("/public/sections", asyncHandler(async (_request, response) => {
  const counts = await database.article.groupBy({
    by: ["section"],
    where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
    _count: { _all: true }
  });
  response.json({
    sections: editorialSections.map((section) => ({
      slug: section.slug,
      title: section.title,
      description: section.description,
      articleCount: counts.find((item) => item.section === section.value)?._count._all ?? 0
    }))
  });
}));

platformRoutes.get("/public/sitemap", asyncHandler(async (request, response) => {
  const input = z.object({
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(10_000).default(10_000)
  }).parse(request.query);
  const where = { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC };
  const [articles, total] = await Promise.all([
    database.article.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      select: {
        slug: true,
        contentType: true,
        publishedAt: true,
        publication: { select: { slug: true } }
      }
    }),
    database.article.count({ where })
  ]);
  response.json({
    articles,
    pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) }
  });
}));

platformRoutes.get("/public/topics", asyncHandler(async (_request, response) => {
  const topics = await database.topic.findMany({
    where: {
      articles: {
        some: { article: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } }
      }
    },
    orderBy: { name: "asc" },
    select: { name: true, slug: true }
  });
  response.json({ topics });
}));

platformRoutes.get("/public/topics/:slug", asyncHandler(async (request, response) => {
  const topic = await database.topic.findFirst({
    where: {
      slug: request.params.slug,
      articles: {
        some: { article: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } }
      }
    },
    select: { name: true, slug: true }
  });
  if (!topic) throw new HttpError(404, "Topic not found");
  response.json({ topic });
}));

platformRoutes.get("/public/search", asyncHandler(async (request, response) => {
  const input = z.object({
    q: z.string().trim().min(1).max(100),
    type: z.enum(["all", "articles", "topics", "publications", "authors"]).default("all"),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12)
  }).parse(request.query);

  const articleWhere = {
    status: ArticleStatus.PUBLISHED,
    visibility: ContentVisibility.PUBLIC,
    OR: [
      { title: { contains: input.q, mode: "insensitive" as const } },
      { subtitle: { contains: input.q, mode: "insensitive" as const } },
      { excerpt: { contains: input.q, mode: "insensitive" as const } },
      { topics: { some: { topic: { name: { contains: input.q, mode: "insensitive" as const } } } } }
    ]
  };

  if (input.type === "articles") {
    const [articles, total] = await Promise.all([
      database.article.findMany({
        where: articleWhere,
        orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
        skip: (input.page - 1) * input.pageSize,
        take: input.pageSize,
        select: {
          id: true, title: true, slug: true, subtitle: true, excerpt: true, publishedAt: true, section: true, format: true, contentType: true, typeMetadata: true,
          author: { select: { name: true, username: true, avatarUrl: true } },
          publication: { select: { name: true, slug: true } },
          topics: { select: { topic: { select: { name: true, slug: true } } } }
        }
      }),
      database.article.count({ where: articleWhere })
    ]);
    response.json({ articles, topics: [], publications: [], authors: [], pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) } });
    return;
  }

  const [articles, topics, publications, authors] = await Promise.all([
    input.type === "all"
      ? database.article.findMany({
          where: articleWhere,
          orderBy: { publishedAt: "desc" },
          take: 8,
          select: {
            id: true, title: true, slug: true, subtitle: true, excerpt: true, publishedAt: true, section: true, format: true, contentType: true, typeMetadata: true,
            author: { select: { name: true, username: true, avatarUrl: true } },
            publication: { select: { name: true, slug: true } },
            topics: { select: { topic: { select: { name: true, slug: true } } } }
          }
        })
      : [],
    input.type === "all" || input.type === "topics"
      ? database.topic.findMany({
          where: { name: { contains: input.q, mode: "insensitive" }, articles: { some: { article: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } } } },
          take: 8,
          orderBy: { name: "asc" },
          select: { name: true, slug: true }
        })
      : [],
    input.type === "all" || input.type === "publications"
      ? database.publication.findMany({
          where: {
            OR: [
              { name: { contains: input.q, mode: "insensitive" } },
              { description: { contains: input.q, mode: "insensitive" } }
            ],
            articles: { some: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } }
          },
          take: 8,
          orderBy: { name: "asc" },
          select: { name: true, slug: true, description: true }
        })
      : [],
    input.type === "all" || input.type === "authors"
      ? database.user.findMany({
          where: {
            deletedAt: null,
            profileVisibility: "PUBLIC",
            OR: [
              { name: { contains: input.q, mode: "insensitive" } },
              { username: { contains: input.q, mode: "insensitive" } }
            ],
            articles: { some: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } }
          },
          take: 8,
          orderBy: { name: "asc" },
          select: { name: true, username: true, avatarUrl: true, bio: true }
        })
      : []
  ]);

  const total = articles.length + topics.length + publications.length + authors.length;
  response.json({
    articles,
    topics,
    publications,
    authors,
    pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.max(1, Math.ceil(total / input.pageSize)) }
  });
}));

platformRoutes.get("/public/publications", asyncHandler(async (request, response) => {
  const input = z.object({
    q: z.string().trim().max(100).optional(),
    kind: z.nativeEnum(PublicationKind).optional(),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(50)
  }).parse(request.query);
  const where = {
    ...(input.kind ? { kind: input.kind } : {}),
    ...(input.q ? {
      OR: [
        { name: { contains: input.q, mode: "insensitive" as const } },
        { description: { contains: input.q, mode: "insensitive" as const } }
      ]
    } : {})
  };
  const [publications, total] = await Promise.all([
    database.publication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      select: {
        id: true, name: true, slug: true, description: true, kind: true,
        _count: {
          select: {
            articles: { where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } },
            follows: true,
            members: true
          }
        }
      }
    }),
    database.publication.count({ where })
  ]);
  response.json({ publications, pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) } });
}));

platformRoutes.get("/public/publications/:slug", asyncHandler(async (request, response) => {
  const publication = await database.publication.findUnique({
    where: { slug: request.params.slug },
    select: {
      id: true, name: true, slug: true, description: true, editorialPolicy: true, kind: true,
      _count: {
        select: {
          follows: true,
          articles: { where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } },
          members: true
        }
      },
      members: {
        orderBy: [{ role: "asc" }, { createdAt: "asc" }],
        select: {
          role: true,
          user: { select: { name: true, username: true, avatarUrl: true, bio: true, profileVisibility: true, deletedAt: true } }
        }
      },
      articles: {
        where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
        orderBy: { publishedAt: "desc" },
        select: {
          id: true, title: true, slug: true, subtitle: true, excerpt: true, publishedAt: true,
          contentType: true, section: true, format: true,
          topics: { select: { topic: { select: { name: true, slug: true } } } },
          _count: { select: { likes: true, reposts: true, comments: { where: { deletedAt: null } } } },
          mediaAssets: {
            where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { id: true }
          },
          author: { select: { name: true, username: true, avatarUrl: true } }
        }
      }
    }
  });
  if (!publication) throw new HttpError(404, "Publication not found");
  const { members, _count, ...rest } = publication;
  response.json({
    publication: {
      ...rest,
      followerCount: _count.follows,
      articleCount: _count.articles,
      memberCount: _count.members,
      contributors: members
        .filter((member) => !member.user.deletedAt && member.user.profileVisibility !== "PRIVATE")
        .map((member) => ({
          role: member.role,
          name: member.user.name,
          username: member.user.username,
          avatarUrl: member.user.avatarUrl,
          bio: member.user.bio
        })),
      articles: rest.articles.map(({ mediaAssets, ...article }) => ({
        ...article,
        coverImageId: mediaAssets[0]?.id ?? null
      }))
    }
  });
}));

platformRoutes.get("/public/publications/:slug/feed.xml", asyncHandler(async (request, response) => {
  const publication = await database.publication.findUnique({
    where: { slug: request.params.slug },
    select: {
      name: true,
      slug: true,
      description: true,
      articles: {
        where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
        orderBy: { publishedAt: "desc" },
        take: 30,
        select: { title: true, slug: true, excerpt: true, publishedAt: true, contentType: true, author: { select: { name: true } } }
      }
    }
  });
  if (!publication) throw new HttpError(404, "Publication not found");
  const siteUrl = env.WEB_ORIGIN.replace(/\/+$/, "");
  const items = publication.articles.map((item) => {
    const href = `${siteUrl}/article/${publication.slug}/${item.slug}`;
    return `<item><title>${xmlEscape(item.title)}</title><link>${xmlEscape(href)}</link><guid>${xmlEscape(href)}</guid><description>${xmlEscape(item.excerpt || "")}</description>${item.publishedAt ? `<pubDate>${item.publishedAt.toUTCString()}</pubDate>` : ""}<author>${xmlEscape(item.author.name)}</author></item>`;
  }).join("\n");
  const rss = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xmlEscape(publication.name)} — THANATOS</title><link>${xmlEscape(`${siteUrl}/publications/${publication.slug}`)}</link><description>${xmlEscape(publication.description || `Published work from ${publication.name}`)}</description>${items}</channel></rss>`;
  response.setHeader("content-type", "application/rss+xml; charset=utf-8");
  response.send(rss);
}));

platformRoutes.get("/public/articles/:id/citation", asyncHandler(async (request, response) => {
  const input = z.object({ format: z.enum(["bibtex", "ris"]).default("bibtex") }).parse(request.query);
  const articleId = z.string().uuid().parse(request.params.id);
  const article = await database.article.findFirst({
    where: { id: articleId, status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
    select: {
      id: true, title: true, slug: true, publishedAt: true,
      author: { select: { name: true } },
      publication: { select: { name: true, slug: true } }
    }
  });
  if (!article) throw new HttpError(404, "Article not found");
  const content = input.format === "ris" ? formatRis(article) : formatBibtex(article);
  response.setHeader("content-type", "text/plain; charset=utf-8");
  response.send(content);
}));

platformRoutes.get("/public/content/:slug", asyncHandler(async (request, response) => {
  const article = await database.article.findFirst({
    where: {
      slug: request.params.slug,
      status: ArticleStatus.PUBLISHED,
      visibility: ContentVisibility.PUBLIC
    },
    select: {
      id: true, title: true, slug: true, subtitle: true, excerpt: true, bodyCipher: true,
      contentType: true, typeMetadata: true, section: true, format: true, publishedAt: true, updatedAt: true,
      author: { select: { name: true, username: true, avatarUrl: true } },
      publication: { select: { name: true, slug: true, description: true } },
      contributors: { select: { role: true, user: { select: { name: true, username: true } } } },
      references: { select: { publicLabel: true, publicNote: true, publicUrl: true } },
      mediaAssets: {
        where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true }
      },
      topics: { select: { topic: { select: { name: true, slug: true } } } }
    }
  });
  if (!article) throw new HttpError(404, "Content not found");
  const { bodyCipher, references, topics, contributors, mediaAssets, ...publicArticle } = article;
  response.json({
    article: {
      ...publicArticle,
      body: sanitizeArticleBody(decrypt(bodyCipher)),
      typeMetadata: sanitizeArticleMetadata(publicArticle.typeMetadata),
      coverImageId: mediaAssets[0]?.id ?? null,
      contributors: contributors.map(({ role, user }) => ({ role, ...user })),
      references,
      topics: topics.map(({ topic }) => topic)
    }
  });
}));

platformRoutes.get("/public/articles/:publicationSlug/:articleSlug", asyncHandler(async (request, response) => {
  const article = await database.article.findFirst({
    where: {
      slug: request.params.articleSlug,
      status: ArticleStatus.PUBLISHED,
      visibility: ContentVisibility.PUBLIC,
      publication: { slug: request.params.publicationSlug }
    },
    select: {
      id: true,
      title: true,
      slug: true,
      subtitle: true,
      excerpt: true,
      bodyCipher: true,
      section: true,
      format: true,
      contentType: true,
      typeMetadata: true,
      publishedAt: true,
      updatedAt: true,
      author: { select: { name: true, username: true, avatarUrl: true } },
      publication: { select: { name: true, slug: true, description: true } },
      references: { select: { publicLabel: true, publicNote: true, publicUrl: true } },
      mediaAssets: {
        where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true }
      },
      referenceLinks: {
        orderBy: { createdAt: "asc" },
        select: {
          citationKey: true,
          reference: {
            select: { title: true, authors: true, year: true, publication: true, volume: true, issue: true, pages: true, publisher: true, doi: true, url: true }
          }
        }
      },
      topics: { select: { topic: { select: { name: true, slug: true } } } },
      corrections: {
        orderBy: { createdAt: "desc" },
        select: { id: true, category: true, description: true, createdAt: true }
      }
    }
  });
  if (!article) throw new HttpError(404, "Article not found");
  const { bodyCipher, references, referenceLinks, topics, mediaAssets, ...publicArticle } = article;
  const topicIds = topics.map(({ topic }) => topic.slug);
  const [prevArticle, nextArticle, relatedArticles] = await Promise.all([
    article.publishedAt ? database.article.findFirst({
      where: {
        status: ArticleStatus.PUBLISHED,
        visibility: ContentVisibility.PUBLIC,
        publication: { slug: request.params.publicationSlug },
        publishedAt: { lt: article.publishedAt },
        id: { not: article.id }
      },
      orderBy: { publishedAt: "desc" },
      select: { title: true, slug: true, contentType: true, publication: { select: { slug: true } } }
    }) : null,
    article.publishedAt ? database.article.findFirst({
      where: {
        status: ArticleStatus.PUBLISHED,
        visibility: ContentVisibility.PUBLIC,
        publication: { slug: request.params.publicationSlug },
        publishedAt: { gt: article.publishedAt },
        id: { not: article.id }
      },
      orderBy: { publishedAt: "asc" },
      select: { title: true, slug: true, contentType: true, publication: { select: { slug: true } } }
    }) : null,
    database.article.findMany({
      where: {
        status: ArticleStatus.PUBLISHED,
        visibility: ContentVisibility.PUBLIC,
        id: { not: article.id },
        OR: [
          ...(topicIds.length ? [{ topics: { some: { topic: { slug: { in: topicIds } } } } }] : []),
          { section: article.section }
        ]
      },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: {
        id: true, title: true, slug: true, contentType: true, publishedAt: true,
        author: { select: { name: true, username: true } },
        publication: { select: { name: true, slug: true } }
      }
    })
  ]);
  response.json({
    article: {
      ...publicArticle,
      body: sanitizeArticleBody(decrypt(bodyCipher)),
      typeMetadata: sanitizeArticleMetadata(publicArticle.typeMetadata),
      coverImageId: mediaAssets[0]?.id ?? null,
      references,
      bibliography: referenceLinks,
      topics: topics.map(({ topic }) => topic),
      prevArticle,
      nextArticle,
      relatedArticles
    }
  });
}));

platformRoutes.get("/public/authors/:username", asyncHandler(async (request, response) => {
  const author = await database.user.findUnique({
    where: { username: request.params.username },
    select: {
      name: true, username: true, avatarUrl: true, coverUrl: true, bio: true, deletedAt: true,
      profileVisibility: true, showEmail: true, email: true, location: true, website: true,
      publicAuthorAttribution: true,
      _count: {
        select: {
          followedAuthors: true,
          authorFollows: true,
          articles: { where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } }
        }
      }
    }
  });
  if (!author || (!author.deletedAt && author.profileVisibility === "PRIVATE")) throw new HttpError(404, "Author not found");
  const { deletedAt, email, showEmail, profileVisibility, publicAuthorAttribution, _count, ...publicAuthor } = author;
  response.json({
    author: {
      ...publicAuthor,
      name: deletedAt ? "Former THANATOS contributor" : publicAuthor.name,
      email: !deletedAt && showEmail ? email : undefined,
      profileVisibility,
      publicAuthorAttribution,
      publishedArticleCount: _count.articles,
      followerCount: _count.followedAuthors,
      followingCount: _count.authorFollows,
      accountDeleted: deletedAt !== null
    }
  });
}));

platformRoutes.get("/public/authors/:username/followers", asyncHandler(async (request, response) => {
  const author = await database.user.findFirst({
    where: { username: request.params.username, deletedAt: null, profileVisibility: { not: "PRIVATE" } },
    select: { id: true }
  });
  if (!author) throw new HttpError(404, "Author not found");
  const followers = await database.authorFollow.findMany({
    where: { authorId: author.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { follower: { select: { name: true, username: true, avatarUrl: true, profileVisibility: true } } }
  });
  response.json({
    users: followers
      .map(({ follower }) => follower)
      .filter((follower) => follower.profileVisibility !== "PRIVATE")
      .map(({ profileVisibility, ...follower }) => follower)
  });
}));

platformRoutes.get("/public/authors/:username/following", asyncHandler(async (request, response) => {
  const author = await database.user.findFirst({
    where: { username: request.params.username, deletedAt: null, profileVisibility: { not: "PRIVATE" } },
    select: { id: true }
  });
  if (!author) throw new HttpError(404, "Author not found");
  const following = await database.authorFollow.findMany({
    where: { followerId: author.id },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { author: { select: { name: true, username: true, avatarUrl: true, profileVisibility: true } } }
  });
  response.json({
    users: following
      .map(({ author: followed }) => followed)
      .filter((followed) => followed.profileVisibility !== "PRIVATE")
      .map(({ profileVisibility, ...followed }) => followed)
  });
}));

platformRoutes.get("/public/articles/:id/comments", asyncHandler(async (request, response) => {
  const articleId = z.string().uuid().parse(request.params.id);
  const article = await database.article.findFirst({
    where: { id: articleId, status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
    select: { id: true, authorId: true, title: true, slug: true, publication: { select: { slug: true } } }
  });
  if (!article) throw new HttpError(404, "Article not found");
  const [comments, total] = await Promise.all([
    database.articleComment.findMany({
      where: { articleId, deletedAt: null },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        id: true, content: true, createdAt: true, editedAt: true, parentId: true, authorId: true,
        author: { select: { name: true, username: true, avatarUrl: true, deletedAt: true, profileVisibility: true } }
      }
    }),
    database.articleComment.count({ where: { articleId, deletedAt: null } })
  ]);
  const roots = comments.filter((comment) => !comment.parentId).reverse();
  const publicComment = ({ authorId, author, ...comment }: typeof comments[number]) => {
      const { deletedAt, profileVisibility, ...publicAuthor } = author;
      return {
        ...comment,
        authorId: deletedAt ? null : authorId,
        author: deletedAt
          ? { name: "Former contributor", username: null, avatarUrl: null }
          : {
              ...publicAuthor,
              username: profileVisibility === "PRIVATE" ? null : publicAuthor.username,
              avatarUrl: profileVisibility === "PRIVATE" ? null : publicAuthor.avatarUrl
            }
      };
  };
  response.json({
    comments: roots.map((root) => ({
      ...publicComment(root),
      replies: comments
        .filter((comment) => comment.parentId === root.id)
        .reverse()
        .map(publicComment)
    })),
    total
  });
}));

platformRoutes.use(authenticate);

platformRoutes.get("/research/projects", asyncHandler(async (request, response) => {
  const projects = await database.researchProject.findMany({
    where: { ownerId: request.userId },
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { documents: true, references: true } } }
  });
  response.json({ projects });
}));

platformRoutes.post("/research/projects", asyncHandler(async (request, response) => {
  const input = z.object({ title: z.string().trim().min(2).max(180), description: z.string().trim().max(5000).default("") }).parse(request.body);
  const project = await database.researchProject.create({ data: { ...input, ownerId: request.userId! } });
  response.status(201).json({ project });
}));

platformRoutes.get("/research/projects/:id", asyncHandler(async (request, response) => {
  const project = await database.researchProject.findFirst({
    where: { id: request.params.id, ownerId: request.userId },
    include: {
      documents: { select: { id: true, title: true, contentType: true, status: true } },
      references: { select: { id: true, title: true, authors: true } }
    }
  });
  if (!project) throw new HttpError(404, "Research project not found");
  response.json({ project });
}));

platformRoutes.get("/references", asyncHandler(async (request, response) => {
  const input = z.object({ q: z.string().trim().max(100).optional(), projectId: z.string().uuid().optional() }).parse(request.query);
  const references = await database.reference.findMany({
    where: {
      ownerId: request.userId,
      ...(input.projectId ? { projectId: input.projectId } : {}),
      ...(input.q ? { OR: [
        { title: { contains: input.q, mode: "insensitive" } },
        { authors: { contains: input.q, mode: "insensitive" } },
        { doi: { contains: input.q, mode: "insensitive" } }
      ] } : {})
    },
    orderBy: { updatedAt: "desc" }
  });
  response.json({ references });
}));

platformRoutes.post("/references", asyncHandler(async (request, response) => {
  const input = z.object({
    title: z.string().trim().min(1).max(500),
    authors: z.string().trim().max(1000).default(""),
    year: z.coerce.number().int().min(0).max(2200).optional(),
    publication: z.string().trim().max(300).default(""),
    volume: z.string().trim().max(50).default(""),
    issue: z.string().trim().max(50).default(""),
    pages: z.string().trim().max(100).default(""),
    publisher: z.string().trim().max(300).default(""),
    doi: z.string().trim().max(300).default(""),
    url: z.string().url().max(2048).optional().or(z.literal("")).default(""),
    isbn: z.string().trim().max(100).default(""),
    issn: z.string().trim().max(100).default(""),
    abstract: z.string().trim().max(10000).default(""),
    keywords: z.string().trim().max(1000).default(""),
    publicationType: z.string().trim().max(80).default("ARTICLE"),
    projectId: z.string().uuid().optional()
  }).parse(request.body);
  if (input.projectId) {
    const project = await database.researchProject.findFirst({ where: { id: input.projectId, ownerId: request.userId }, select: { id: true } });
    if (!project) throw new HttpError(404, "Research project not found");
  }
  const reference = await database.reference.create({ data: { ...input, ownerId: request.userId! } });
  response.status(201).json({ reference });
}));

platformRoutes.post("/references/import/bibtex", asyncHandler(async (request, response) => {
  const input = z.object({ bibtex: z.string().trim().min(1).max(2_000_000), projectId: z.string().uuid().optional() }).parse(request.body);
  const citation = await import("@citation-js/core");
  await import("@citation-js/plugin-bibtex");
  const parsed = citation.Cite.async(input.bibtex);
  const data = await parsed;
  const records = JSON.parse(data.format("data")) as Array<{ title?: string; author?: Array<{ family?: string; given?: string }>; issued?: { "date-parts"?: number[][] }; DOI?: string; URL?: string; "container-title"?: string; volume?: string; issue?: string; page?: string; publisher?: string }>;
  const created = await database.$transaction(records.map((record) => database.reference.create({
    data: {
      ownerId: request.userId!,
      projectId: input.projectId,
      title: record.title || "Untitled reference",
      authors: (record.author || []).map((author) => [author.given, author.family].filter(Boolean).join(" ")).join("; "),
      year: record.issued?.["date-parts"]?.[0]?.[0],
      publication: record["container-title"] || "",
      volume: record.volume || "",
      issue: record.issue || "",
      pages: record.page || "",
      publisher: record.publisher || "",
      doi: record.DOI || "",
      url: record.URL || ""
    }
  })));
  response.status(201).json({ references: created, imported: created.length });
}));

platformRoutes.get("/references/export/:format", asyncHandler(async (request, response) => {
  const format = z.enum(["ris", "bibtex", "csl"]).parse(request.params.format);
  const references = await database.reference.findMany({ where: { ownerId: request.userId }, orderBy: { createdAt: "asc" } });
  const data = references.map((reference) => ({
    id: reference.id,
    type: "article",
    title: reference.title,
    author: reference.authors ? reference.authors.split(";").map((name) => ({ literal: name.trim() })) : undefined,
    issued: reference.year ? { "date-parts": [[reference.year]] } : undefined,
    DOI: reference.doi || undefined,
    URL: reference.url || undefined,
    "container-title": reference.publication || undefined,
    volume: reference.volume || undefined,
    issue: reference.issue || undefined,
    page: reference.pages || undefined,
    publisher: reference.publisher || undefined
  }));
  const citation = await import("@citation-js/core");
  await import("@citation-js/plugin-bibtex");
  await import("@citation-js/plugin-csl");
  const output = format === "csl"
    ? JSON.stringify(data)
    : format === "bibtex"
      ? new citation.Cite(data).format("bibtex")
      : references.map((reference) => [
        "TY  - JOUR",
        `T1  - ${reference.title}`,
        `AU  - ${reference.authors}`,
        reference.year ? `PY  - ${reference.year}` : "",
        reference.doi ? `DO  - ${reference.doi}` : "",
        reference.url ? `UR  - ${reference.url}` : "",
        "ER  -"
      ].filter(Boolean).join("\n")).join("\n\n");
  response.setHeader("Content-Type", format === "csl" ? "application/json" : format === "bibtex" ? "application/x-bibtex" : "application/x-research-info-systems");
  response.setHeader("Content-Disposition", `attachment; filename="thanatos-references.${format}"`);
  response.send(output);
}));

platformRoutes.post("/references/citations", asyncHandler(async (request, response) => {
  const input = z.object({
    referenceIds: z.array(z.string().uuid()).min(1).max(500),
    style: z.enum(["apa", "mla", "chicago", "ieee", "vancouver"]).default("apa")
  }).parse(request.body);
  const references = await database.reference.findMany({ where: { id: { in: input.referenceIds }, ownerId: request.userId } });
  const data = references.map((reference) => ({
    id: reference.id,
    type: "article-journal",
    title: reference.title,
    author: reference.authors ? reference.authors.split(";").map((name) => {
      const [family, given] = name.split(",").map((part) => part.trim());
      return given ? { family, given } : { literal: family };
    }) : undefined,
    issued: reference.year ? { "date-parts": [[reference.year]] } : undefined,
    DOI: reference.doi || undefined,
    URL: reference.url || undefined,
    "container-title": reference.publication || undefined,
    volume: reference.volume || undefined,
    issue: reference.issue || undefined,
    page: reference.pages || undefined,
    publisher: reference.publisher || undefined
  }));
  const template = input.style === "mla" ? "modern-language-association" : input.style === "chicago" ? "chicago-author-date" : input.style === "ieee" ? "vancouver" : input.style === "vancouver" ? "vancouver" : "apa";
  const citation = await import("@citation-js/core");
  await import("@citation-js/plugin-csl");
  const bibliography = new citation.Cite(data).format("bibliography", { format: "text", template, lang: "en-US" });
  response.json({ style: input.style, bibliography, count: references.length });
}));

platformRoutes.get("/private/search", asyncHandler(async (request, response) => {
  const input = z.object({ q: z.string().trim().min(1).max(100) }).parse(request.query);
  const investigations = await database.investigation.findMany({
    where: {
      members: { some: { userId: request.userId } }
    },
    take: 20,
    orderBy: { updatedAt: "desc" },
    select: { id: true, titleCipher: true, descriptionCipher: true, updatedAt: true }
  });
  const matchingInvestigations = investigations
    .map((item) => ({
      id: item.id,
      title: decrypt(item.titleCipher),
      description: decrypt(item.descriptionCipher),
      updatedAt: item.updatedAt
    }))
    .filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(input.q.toLowerCase()))
    .slice(0, 10);

  const sources = await database.source.findMany({
    where: {
      investigations: { some: { investigation: { members: { some: { userId: request.userId } } } } }
    },
    take: 100,
    orderBy: { updatedAt: "desc" },
    select: { id: true, titleCipher: true, descriptionCipher: true, updatedAt: true }
  });
  const matchingSources = sources
    .map((item) => ({
      id: item.id,
      title: decrypt(item.titleCipher),
      description: decrypt(item.descriptionCipher),
      updatedAt: item.updatedAt
    }))
    .filter((item) => `${item.title} ${item.description}`.toLowerCase().includes(input.q.toLowerCase()))
    .slice(0, 10);

  const articles = await database.article.findMany({
    where: { authorId: request.userId },
    take: 20,
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, subtitle: true, excerpt: true, status: true, updatedAt: true }
  });
  const matchingArticles = articles
    .filter((item) => `${item.title} ${item.subtitle} ${item.excerpt}`.toLowerCase().includes(input.q.toLowerCase()))
    .slice(0, 10);

  const searchWords = documentSearchWords(input.q);
  const searchableFiles = searchWords.length === 0 ? [] : await database.sourceFile.findMany({
    where: {
      scanState: "CLEARED",
      extractionStatus: { in: ["READY", "PARTIAL"] },
      searchTokens: { hasEvery: documentSearchTokens(input.q) },
      source: {
        investigations: {
          some: { investigation: { members: { some: { userId: request.userId } } } }
        }
      }
    },
    take: 100,
    orderBy: { createdAt: "desc" },
    select: {
      id: true, sourceId: true, originalNameCipher: true, extractedTextCipher: true,
      source: { select: { titleCipher: true } }
    }
  });
  const matchingDocuments = searchableFiles.flatMap((file) => {
    const text = decrypt(file.extractedTextCipher);
    const normalizedText = text.toLowerCase();
    if (!searchWords.every((word) => normalizedText.includes(word))) return [];
    const matchAt = normalizedText.indexOf(searchWords[0]);
    const excerpt = text.slice(Math.max(0, matchAt - 80), Math.min(text.length, matchAt + searchWords[0].length + 160))
      .replace(/\s+/g, " ")
      .trim();
    return [{
      id: file.id,
      sourceId: file.sourceId,
      sourceTitle: decrypt(file.source.titleCipher),
      name: decrypt(file.originalNameCipher),
      excerpt
    }];
  }).slice(0, 10);

  response.json({
    investigations: matchingInvestigations,
    sources: matchingSources,
    articles: matchingArticles,
    documents: matchingDocuments
  });
}));

platformRoutes.get("/reader/bookmarks", asyncHandler(async (request, response) => {
  const bookmarks = await database.articleBookmark.findMany({
    where: {
      userId: request.userId,
      article: {
        is: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC }
      }
    },
    orderBy: { createdAt: "desc" },
    include: {
      article: {
        select: {
          id: true, title: true, slug: true, subtitle: true, excerpt: true, publishedAt: true,
          author: { select: { name: true, username: true } },
          publication: { select: { name: true, slug: true } }
        }
      }
    }
  });
  response.json({ bookmarks: bookmarks.map(({ article, createdAt }) => ({ ...article, bookmarkedAt: createdAt })) });
}));

platformRoutes.get("/reader/reactions", asyncHandler(async (request, response) => {
  const input = z.object({
    ids: z.string().min(1).max(2000).transform((value) => value.split(",")).pipe(z.array(z.string().uuid()).min(1).max(50))
  }).parse(request.query);
  const [likes, reposts] = await Promise.all([
    database.articleLike.findMany({
      where: { userId: request.userId, articleId: { in: input.ids } },
      select: { articleId: true }
    }),
    database.articleRepost.findMany({
      where: { userId: request.userId, articleId: { in: input.ids } },
      select: { articleId: true }
    })
  ]);
  response.json({
    likedArticleIds: likes.map(({ articleId }) => articleId),
    repostedArticleIds: reposts.map(({ articleId }) => articleId)
  });
}));

platformRoutes.get("/reader/feed", asyncHandler(async (request, response) => {
  const input = z.object({
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12)
  }).parse(request.query);
  const [authors, publications, topics] = await Promise.all([
    database.authorFollow.findMany({ where: { followerId: request.userId }, select: { authorId: true } }),
    database.publicationFollow.findMany({ where: { userId: request.userId }, select: { publicationId: true } }),
    database.topicFollow.findMany({ where: { userId: request.userId }, select: { topicId: true } })
  ]);
  const followedContent = [
    ...(authors.length ? [{ authorId: { in: authors.map(({ authorId }) => authorId) } }] : []),
    ...(authors.length ? [{ reposts: { some: { userId: { in: authors.map(({ authorId }) => authorId) } } } }] : []),
    ...(publications.length ? [{ publicationId: { in: publications.map(({ publicationId }) => publicationId) } }] : []),
    ...(topics.length ? [
      { topics: { some: { topicId: { in: topics.map(({ topicId }) => topicId) } } } }
    ] : [])
  ];
  if (!followedContent.length) {
    response.json({ articles: [], pagination: { page: input.page, pageSize: input.pageSize, total: 0, totalPages: 0 } });
    return;
  }
  const where = {
    status: ArticleStatus.PUBLISHED,
    visibility: ContentVisibility.PUBLIC,
    OR: followedContent
  };
  const [articles, total] = await Promise.all([
    database.article.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      select: {
        id: true, title: true, slug: true, subtitle: true, excerpt: true, publishedAt: true,
        section: true, format: true, contentType: true, typeMetadata: true,
        author: { select: { name: true, username: true, avatarUrl: true } },
        publication: { select: { name: true, slug: true } },
        topics: { select: { topic: { select: { name: true, slug: true } } } },
        _count: {
          select: {
            likes: true,
            reposts: true,
            comments: { where: { deletedAt: null } }
          }
        },
        mediaAssets: {
          where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true }
        }
      }
    }),
    database.article.count({ where })
  ]);
  response.json({
    articles: articles.map(({ mediaAssets, ...article }) => ({ ...article, coverImageId: mediaAssets[0]?.id ?? null })),
    pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) }
  });
}));

platformRoutes.get("/reader/recommendations", asyncHandler(async (request, response) => {
  const input = z.object({
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12)
  }).parse(request.query);
  const [topicFollows, authorFollows, publicationFollows] = await Promise.all([
    database.topicFollow.findMany({
      where: { userId: request.userId! },
      select: { topic: { select: { id: true, name: true } } }
    }),
    database.authorFollow.findMany({ where: { followerId: request.userId! }, select: { authorId: true } }),
    database.publicationFollow.findMany({ where: { userId: request.userId! }, select: { publicationId: true } })
  ]);
  const followedTopicIds = new Set(topicFollows.map(({ topic }) => topic.id));
  const followedAuthorIds = new Set(authorFollows.map(({ authorId }) => authorId));
  const followedPublicationIds = new Set(publicationFollows.map(({ publicationId }) => publicationId));
  const candidates = await database.article.findMany({
    where: {
      status: ArticleStatus.PUBLISHED,
      visibility: ContentVisibility.PUBLIC,
      authorId: { not: request.userId! }
    },
    orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
    take: 200,
    select: {
      id: true, authorId: true, publicationId: true, title: true, slug: true, subtitle: true, excerpt: true,
      publishedAt: true, section: true, format: true, contentType: true, typeMetadata: true,
      author: { select: { name: true, username: true, avatarUrl: true } },
      publication: { select: { name: true, slug: true } },
      topics: { select: { topic: { select: { id: true, name: true, slug: true } } } },
      _count: { select: { likes: true, reposts: true } },
      mediaAssets: {
        where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true }
      }
    }
  });
  type Candidate = (typeof candidates)[number];
  const publishedCandidates = candidates.filter(
    (article): article is Candidate & { publishedAt: Date } => article.publishedAt !== null
  );
  const discoveryPool = publishedCandidates.filter((article) =>
    !followedAuthorIds.has(article.authorId) &&
    (!article.publicationId || !followedPublicationIds.has(article.publicationId))
  );
  const pool = discoveryPool.length ? discoveryPool : publishedCandidates;
  const ranked = pool.map((article) => {
    const matchingTopics = article.topics
      .map(({ topic }) => topic)
      .filter((topic) => followedTopicIds.has(topic.id));
    const engagement = article._count.likes + article._count.reposts * 2;
    const ageInDays = Math.max(0, (Date.now() - article.publishedAt.getTime()) / 86_400_000);
    const score = matchingTopics.length * 5 + Math.log1p(engagement) * 2 + 2 / (1 + ageInDays / 7);
    const recommendationReason = matchingTopics[0]
      ? `Because you follow ${matchingTopics[0].name}`
      : engagement > 0
        ? "Popular with readers"
        : "Recently published";
    return { article, score, recommendationReason };
  }).sort((left, right) =>
    right.score - left.score ||
    right.article.publishedAt.getTime() - left.article.publishedAt.getTime() ||
    left.article.id.localeCompare(right.article.id)
  );
  const total = ranked.length;
  const page = ranked.slice((input.page - 1) * input.pageSize, input.page * input.pageSize);
  response.json({
    articles: page.map(({ article, recommendationReason }) => ({
      id: article.id,
      title: article.title,
      slug: article.slug,
      subtitle: article.subtitle,
      excerpt: article.excerpt,
      publishedAt: article.publishedAt,
      section: article.section,
      format: article.format,
      contentType: article.contentType,
      typeMetadata: article.typeMetadata,
      author: article.author,
      publication: article.publication,
      topics: article.topics.map(({ topic }) => ({ topic })),
      _count: article._count,
      coverImageId: article.mediaAssets[0]?.id ?? null,
      recommendationReason
    })),
    pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) }
  });
}));

platformRoutes.post("/articles/:id/like", authRateLimit("article-like", 60, 60), asyncHandler(async (request, response) => {
  const articleId = z.string().uuid().parse(request.params.id);
  const article = await database.article.findFirst({
    where: { id: articleId, status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
    select: { id: true, authorId: true, title: true, slug: true, publication: { select: { slug: true } } }
  });
  if (!article) throw new HttpError(404, "Article not found");
  await database.$transaction(async (tx) => {
    const inserted = await tx.articleLike.createMany({
      data: { userId: request.userId!, articleId },
      skipDuplicates: true
    });
    if (inserted.count > 0) {
      await tx.feedEventOutbox.create({
        data: { eventType: "article.liked", payload: { articleId, actorId: request.userId } }
      });
      if (article.authorId !== request.userId) {
        await tx.notification.create({
          data: {
            userId: article.authorId,
            type: "ARTICLE_LIKED",
            title: "Someone liked your work",
            body: article.title,
            href: article.publication?.slug ? `/article/${article.publication.slug}/${article.slug}` : `/content/${article.slug}`
          }
        });
      }
    }
  });
  response.status(201).json({ liked: true });
}));

platformRoutes.delete("/articles/:id/like", authRateLimit("article-like", 60, 60), asyncHandler(async (request, response) => {
  const articleId = z.string().uuid().parse(request.params.id);
  await database.$transaction(async (tx) => {
    const removed = await tx.articleLike.deleteMany({ where: { userId: request.userId, articleId } });
    if (removed.count > 0) {
      await tx.feedEventOutbox.create({
        data: { eventType: "article.unliked", payload: { articleId, actorId: request.userId } }
      });
    }
  });
  response.status(204).end();
}));

platformRoutes.post("/articles/:id/repost", authRateLimit("article-repost", 30, 60), asyncHandler(async (request, response) => {
  const articleId = z.string().uuid().parse(request.params.id);
  const article = await database.article.findFirst({
    where: { id: articleId, status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
    select: { id: true }
  });
  if (!article) throw new HttpError(404, "Article not found");
  await database.$transaction(async (tx) => {
    const inserted = await tx.articleRepost.createMany({
      data: { userId: request.userId!, articleId },
      skipDuplicates: true
    });
    if (inserted.count > 0) {
      await tx.feedEventOutbox.create({
        data: { eventType: "article.reposted", payload: { articleId, actorId: request.userId } }
      });
    }
  });
  response.status(201).json({ reposted: true });
}));

platformRoutes.delete("/articles/:id/repost", authRateLimit("article-repost", 30, 60), asyncHandler(async (request, response) => {
  const articleId = z.string().uuid().parse(request.params.id);
  await database.$transaction(async (tx) => {
    const removed = await tx.articleRepost.deleteMany({ where: { userId: request.userId, articleId } });
    if (removed.count > 0) {
      await tx.feedEventOutbox.create({
        data: { eventType: "article.unreposted", payload: { articleId, actorId: request.userId } }
      });
    }
  });
  response.status(204).end();
}));

platformRoutes.post("/articles/:id/comments", authRateLimit("article-comment", 20, 60), asyncHandler(async (request, response) => {
  const articleId = z.string().uuid().parse(request.params.id);
  const input = z.object({
    content: z.string().trim().min(1).max(3000),
    parentId: z.string().uuid().optional()
  }).parse(request.body);
  const article = await database.article.findFirst({
    where: { id: articleId, status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
    select: { id: true, authorId: true, title: true, slug: true, publication: { select: { slug: true } } }
  });
  if (!article) throw new HttpError(404, "Article not found");
  if (input.parentId) {
    const parent = await database.articleComment.findFirst({
      where: { id: input.parentId, articleId, deletedAt: null },
      select: { id: true, authorId: true }
    });
    if (!parent) throw new HttpError(404, "Parent comment not found");
  }
  const comment = await database.$transaction(async (tx) => {
    const created = await tx.articleComment.create({
      data: { articleId, authorId: request.userId!, content: input.content, parentId: input.parentId },
      select: {
        id: true, content: true, createdAt: true, editedAt: true, parentId: true, authorId: true,
        author: { select: { name: true, username: true, avatarUrl: true, profileVisibility: true } }
      }
    });
    await tx.feedEventOutbox.create({
      data: { eventType: "article.comment.created", payload: { articleId, commentId: created.id, actorId: request.userId } }
    });
    return created;
  });
  const { profileVisibility, ...publicAuthor } = comment.author;
  const href = article.publication?.slug
    ? `/article/${article.publication.slug}/${article.slug}`
    : `/content/${article.slug}`;
  const notificationTargets = new Set<string>();
  if (article.authorId !== request.userId) notificationTargets.add(article.authorId);
  if (input.parentId) {
    const parent = await database.articleComment.findUnique({
      where: { id: input.parentId },
      select: { authorId: true }
    });
    if (parent && parent.authorId !== request.userId) notificationTargets.add(parent.authorId);
  }
  if (notificationTargets.size) {
    const recipients = await database.user.findMany({
      where: { id: { in: [...notificationTargets] }, inAppNotifications: true, deletedAt: null },
      select: { id: true }
    });
    await database.notification.createMany({
      data: recipients.map(({ id }) => ({
        userId: id,
        type: input.parentId ? "COMMENT_REPLY" : "COMMENT_RECEIVED",
        title: input.parentId ? "Someone replied to a comment" : "Someone commented on your work",
        body: article.title,
        href
      }))
    });
  }
  response.status(201).json({
    comment: {
      ...comment,
      author: {
        ...publicAuthor,
        username: profileVisibility === "PRIVATE" ? null : publicAuthor.username,
        avatarUrl: profileVisibility === "PRIVATE" ? null : publicAuthor.avatarUrl
      }
    }
  });
}));

platformRoutes.patch("/articles/:id/comments/:commentId", asyncHandler(async (request, response) => {
  const articleId = z.string().uuid().parse(request.params.id);
  const commentId = z.string().uuid().parse(request.params.commentId);
  const input = z.object({ content: z.string().trim().min(1).max(3000) }).parse(request.body);
  const comment = await database.articleComment.findFirst({
    where: { id: commentId, articleId, deletedAt: null },
    include: { article: { select: { status: true, visibility: true } } }
  });
  if (!comment ||
      comment.article.status !== ArticleStatus.PUBLISHED ||
      comment.article.visibility !== ContentVisibility.PUBLIC) {
    throw new HttpError(404, "Comment not found");
  }
  if (comment.authorId !== request.userId) {
    throw new HttpError(403, "You can only edit your own comment");
  }
  const updated = await database.articleComment.update({
    where: { id: comment.id },
    data: { content: input.content, editedAt: new Date() },
    include: { author: { select: { name: true, username: true, avatarUrl: true, profileVisibility: true } } }
  });
  const { profileVisibility, ...publicAuthor } = updated.author;
  response.json({
    comment: {
      ...updated,
      author: {
        ...publicAuthor,
        username: profileVisibility === "PRIVATE" ? null : publicAuthor.username,
        avatarUrl: profileVisibility === "PRIVATE" ? null : publicAuthor.avatarUrl
      }
    }
  });
}));

platformRoutes.delete("/articles/:id/comments/:commentId", asyncHandler(async (request, response) => {
  const articleId = z.string().uuid().parse(request.params.id);
  const commentId = z.string().uuid().parse(request.params.commentId);
  const comment = await database.articleComment.findFirst({
    where: { id: commentId, articleId, deletedAt: null },
    include: { article: { select: { authorId: true, status: true, visibility: true } } }
  });
  if (!comment ||
      comment.article.status !== ArticleStatus.PUBLISHED ||
      comment.article.visibility !== ContentVisibility.PUBLIC) {
    throw new HttpError(404, "Comment not found");
  }
  if (comment.authorId !== request.userId && comment.article.authorId !== request.userId) {
    throw new HttpError(403, "You cannot remove this comment");
  }
  await database.articleComment.update({ where: { id: comment.id }, data: { deletedAt: new Date() } });
  response.status(204).end();
}));

platformRoutes.post("/articles/:id/bookmark", asyncHandler(async (request, response) => {
  const article = await database.article.findFirst({
    where: { id: request.params.id, status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
    select: { id: true }
  });
  if (!article) throw new HttpError(404, "Article not found");
  await database.articleBookmark.upsert({
    where: { userId_articleId: { userId: request.userId!, articleId: article.id } },
    update: {},
    create: { userId: request.userId!, articleId: article.id }
  });
  response.status(201).json({ bookmarked: true });
}));

platformRoutes.delete("/articles/:id/bookmark", asyncHandler(async (request, response) => {
  await database.articleBookmark.deleteMany({ where: { userId: request.userId, articleId: request.params.id } });
  response.status(204).end();
}));

platformRoutes.post("/publications/:id/follow", asyncHandler(async (request, response) => {
  const identifier = request.params.id;
  const publication = await database.publication.findFirst({
    where: isUuid(identifier) ? { OR: [{ id: identifier }, { slug: identifier }] } : { slug: identifier },
    select: { id: true, name: true, slug: true, createdById: true }
  });
  if (!publication) throw new HttpError(404, "Publication not found");
  await persistPublicationFollow(request.userId!, publication);
  const followerCount = await database.publicationFollow.count({ where: { publicationId: publication.id } });
  request.log.info({ action: "publication.follow", publicationId: publication.id }, "Publication followed");
  response.status(201).json({ following: true, followerCount });
}));

platformRoutes.delete("/publications/:id/follow", asyncHandler(async (request, response) => {
  const identifier = request.params.id;
  const publication = await database.publication.findFirst({
    where: isUuid(identifier) ? { OR: [{ id: identifier }, { slug: identifier }] } : { slug: identifier },
    select: { id: true }
  });
  if (publication) await database.publicationFollow.deleteMany({ where: { userId: request.userId, publicationId: publication.id } });
  response.status(204).end();
}));

platformRoutes.post("/authors/:username/follow", asyncHandler(async (request, response) => {
  const author = await database.user.findFirst({ where: { username: request.params.username, deletedAt: null }, select: { id: true, name: true, username: true } });
  if (!author) throw new HttpError(404, "Author not found");
  if (author.id === request.userId) throw new HttpError(400, "You cannot follow yourself");
  await persistAuthorFollow(request.userId!, author);
  response.status(201).json({ following: true });
}));

platformRoutes.delete("/authors/:username/follow", asyncHandler(async (request, response) => {
  const author = await database.user.findUnique({ where: { username: request.params.username }, select: { id: true } });
  if (author) await database.authorFollow.deleteMany({ where: { followerId: request.userId, authorId: author.id } });
  response.status(204).end();
}));

platformRoutes.post("/topics/:slug/follow", asyncHandler(async (request, response) => {
  const topic = await database.topic.findUnique({ where: { slug: request.params.slug }, select: { id: true } });
  if (!topic) throw new HttpError(404, "Topic not found");
  await database.topicFollow.upsert({
    where: { userId_topicId: { userId: request.userId!, topicId: topic.id } },
    update: {},
    create: { userId: request.userId!, topicId: topic.id }
  });
  response.status(201).json({ following: true });
}));

platformRoutes.delete("/topics/:slug/follow", asyncHandler(async (request, response) => {
  const topic = await database.topic.findUnique({ where: { slug: request.params.slug }, select: { id: true } });
  if (topic) await database.topicFollow.deleteMany({ where: { userId: request.userId, topicId: topic.id } });
  response.status(204).end();
}));

platformRoutes.get("/reader/follows", asyncHandler(async (request, response) => {
  const [authors, publications, topics] = await Promise.all([
    database.authorFollow.findMany({
      where: { followerId: request.userId },
      include: { author: { select: { name: true, username: true, avatarUrl: true } } },
      orderBy: { createdAt: "desc" }
    }),
    database.publicationFollow.findMany({
      where: { userId: request.userId },
      include: { publication: { select: { id: true, name: true, slug: true, description: true } } },
      orderBy: { createdAt: "desc" }
    }),
    database.topicFollow.findMany({
      where: { userId: request.userId },
      include: { topic: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" }
    })
  ]);
  response.json({
    authors: authors.map(({ author }) => author),
    publications: publications.map(({ publication }) => publication),
    topics: topics.map(({ topic }) => topic)
  });
}));

// Unified follow endpoints (Part 2 contracts)
platformRoutes.get("/users/following", asyncHandler(async (request, response) => {
  const [authors, publications, topics] = await Promise.all([
    database.authorFollow.findMany({
      where: { followerId: request.userId },
      include: { author: { select: { name: true, username: true, avatarUrl: true, bio: true } } },
      orderBy: { createdAt: "desc" }
    }),
    database.publicationFollow.findMany({
      where: { userId: request.userId },
      include: { publication: { select: { id: true, name: true, slug: true, description: true, kind: true } } },
      orderBy: { createdAt: "desc" }
    }),
    database.topicFollow.findMany({
      where: { userId: request.userId },
      include: { topic: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" }
    })
  ]);
  response.json({
    authors: authors.map(({ author }) => author),
    publications: publications.map(({ publication }) => publication),
    topics: topics.map(({ topic }) => topic),
    counts: { authors: authors.length, publications: publications.length, topics: topics.length }
  });
}));

platformRoutes.post("/users/follow", asyncHandler(async (request, response) => {
  const input = z.object({
    kind: z.enum(["author", "publication", "topic"]),
    value: z.string().trim().min(1).max(120)
  }).parse(request.body);
  if (input.kind === "author") {
    const author = await database.user.findFirst({ where: { username: input.value, deletedAt: null }, select: { id: true, name: true, username: true } });
    if (!author) throw new HttpError(404, "Author not found");
    if (author.id === request.userId) throw new HttpError(400, "You cannot follow yourself");
    await persistAuthorFollow(request.userId!, author);
    const followerCount = await database.authorFollow.count({ where: { authorId: author.id } });
    response.status(201).json({ following: true, followerCount });
    return;
  }
  if (input.kind === "publication") {
    const pub = await database.publication.findFirst({
      where: isUuid(input.value) ? { OR: [{ id: input.value }, { slug: input.value }] } : { slug: input.value },
      select: { id: true, name: true, slug: true, createdById: true }
    });
    if (!pub) throw new HttpError(404, "Publication not found");
    await persistPublicationFollow(request.userId!, pub);
    const followerCount = await database.publicationFollow.count({ where: { publicationId: pub.id } });
    response.status(201).json({ following: true, followerCount });
    return;
  }
  const topic = await database.topic.findUnique({ where: { slug: input.value }, select: { id: true } });
  if (!topic) throw new HttpError(404, "Topic not found");
  await database.topicFollow.upsert({
    where: { userId_topicId: { userId: request.userId!, topicId: topic.id } },
    update: {},
    create: { userId: request.userId!, topicId: topic.id }
  });
  const followerCount = await database.topicFollow.count({ where: { topicId: topic.id } });
  response.status(201).json({ following: true, followerCount });
}));

platformRoutes.delete("/users/follow", asyncHandler(async (request, response) => {
  const input = z.object({
    kind: z.enum(["author", "publication", "topic"]),
    value: z.string().trim().min(1).max(120)
  }).parse(request.body && Object.keys(request.body).length ? request.body : request.query);
  if (input.kind === "author") {
    const author = await database.user.findUnique({ where: { username: input.value }, select: { id: true } });
    if (author) await database.authorFollow.deleteMany({ where: { followerId: request.userId, authorId: author.id } });
  } else if (input.kind === "publication") {
    const pub = await database.publication.findFirst({
      where: isUuid(input.value) ? { OR: [{ id: input.value }, { slug: input.value }] } : { slug: input.value },
      select: { id: true }
    });
    if (pub) await database.publicationFollow.deleteMany({ where: { userId: request.userId, publicationId: pub.id } });
  } else {
    const topic = await database.topic.findUnique({ where: { slug: input.value }, select: { id: true } });
    if (topic) await database.topicFollow.deleteMany({ where: { userId: request.userId, topicId: topic.id } });
  }
  response.status(204).end();
}));

platformRoutes.get("/users/suggestions", asyncHandler(async (request, response) => {
  const [authors, publications, topics] = await Promise.all([
    database.user.findMany({
      where: {
        id: { not: request.userId },
        deletedAt: null,
        profileVisibility: "PUBLIC",
        articles: { some: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } }
      },
      take: 6,
      orderBy: { followedAuthors: { _count: "desc" } },
      select: {
        name: true, username: true, avatarUrl: true, bio: true,
        _count: { select: { followedAuthors: true, articles: { where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } } } }
      }
    }),
    database.publication.findMany({
      where: { articles: { some: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } } },
      take: 6,
      orderBy: { follows: { _count: "desc" } },
      select: {
        id: true, name: true, slug: true, description: true, kind: true,
        _count: { select: { follows: true, articles: { where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } } } }
      }
    }),
    database.topic.findMany({
      where: { articles: { some: { article: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC } } } },
      take: 10,
      orderBy: { name: "asc" },
      select: {
        id: true, name: true, slug: true,
        _count: { select: { articles: true, follows: true } }
      }
    })
  ]);
  response.json({ authors, publications, topics });
}));

platformRoutes.get("/feed", asyncHandler(async (request, response) => {
  const input = z.object({
    tab: z.enum(["for-you", "following", "latest", "research", "editorial"]).default("for-you"),
    topic: z.string().trim().min(1).max(80).optional(),
    publication: z.string().trim().min(1).max(100).optional(),
    section: z.nativeEnum(EditorialSection).optional(),
    author: z.string().trim().min(1).max(30).optional(),
    since: z.enum(["7d", "30d", "365d"]).optional(),
    q: z.string().trim().max(100).optional(),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12)
  }).parse(request.query);

  const [authorFollows, pubFollows, topicFollows] = await Promise.all([
    database.authorFollow.findMany({ where: { followerId: request.userId }, select: { authorId: true } }),
    database.publicationFollow.findMany({ where: { userId: request.userId }, select: { publicationId: true } }),
    database.topicFollow.findMany({ where: { userId: request.userId }, select: { topicId: true, topic: { select: { name: true } } } })
  ]);
  const followedAuthorIds = authorFollows.map((f) => f.authorId);
  const followedPubIds = pubFollows.map((f) => f.publicationId);
  const followedTopicIds = topicFollows.map((f) => f.topicId);
  const followedTopicNames = new Map(topicFollows.map((f) => [f.topicId, f.topic.name]));

  const baseWhere = buildPublicArticleWhere({
    q: input.q,
    section: input.section,
    topic: input.topic,
    publication: input.publication,
    author: input.author,
    since: input.since
  });

  let where: Record<string, unknown> = { ...baseWhere };
  if (input.tab === "research") {
    where = { ...baseWhere, contentType: { in: RESEARCH_CONTENT_TYPES } };
  } else if (input.tab === "editorial") {
    where = { ...baseWhere, contentType: { in: EDITORIAL_CONTENT_TYPES } };
  } else if (input.tab === "following") {
    const orFilters = [
      ...(followedAuthorIds.length ? [{ authorId: { in: followedAuthorIds } }] : []),
      ...(followedPubIds.length ? [{ publicationId: { in: followedPubIds } }] : []),
      ...(followedTopicIds.length ? [{ topics: { some: { topicId: { in: followedTopicIds } } } }] : [])
    ];
    if (!orFilters.length) {
      response.json({
        articles: [],
        tab: input.tab,
        activeSignals: { authors: 0, publications: 0, topics: 0 },
        pagination: { page: input.page, pageSize: input.pageSize, total: 0, totalPages: 0 }
      });
      return;
    }
    where = { AND: [baseWhere, { OR: orFilters }] };
  }

  const [articles, total] = await Promise.all([
    database.article.findMany({
      where: where as never,
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      select: {
        id: true, authorId: true, publicationId: true, title: true, slug: true, subtitle: true, excerpt: true,
        publishedAt: true, section: true, format: true, contentType: true, typeMetadata: true,
        author: { select: { name: true, username: true, avatarUrl: true } },
        publication: { select: { name: true, slug: true } },
        topics: { select: { topic: { select: { id: true, name: true, slug: true } } } },
        _count: { select: { likes: true, reposts: true, comments: { where: { deletedAt: null } } } },
        mediaAssets: {
          where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true }
        }
      }
    }),
    database.article.count({ where: where as never })
  ]);

  const enriched = articles.map(({ mediaAssets, authorId, publicationId, ...article }) => {
    const matchedTopic = article.topics.find(({ topic }) => followedTopicIds.includes(topic.id))?.topic;
    let why = "Recently published on THANATOS";
    if (followedAuthorIds.includes(authorId)) why = `You follow ${article.author.name}`;
    else if (publicationId && followedPubIds.includes(publicationId) && article.publication) why = `You follow ${article.publication.name}`;
    else if (matchedTopic) why = `Tagged ${followedTopicNames.get(matchedTopic.id) || matchedTopic.name}`;
    else if (input.tab === "research") why = "Research & scholarly document";
    else if (input.tab === "editorial") why = "Editorial reporting & analysis";
    return {
      ...article,
      coverImageId: mediaAssets[0]?.id ?? null,
      recommendationReason: why
    };
  });

  response.json({
    articles: enriched,
    tab: input.tab,
    activeSignals: { authors: followedAuthorIds.length, publications: followedPubIds.length, topics: followedTopicIds.length },
    pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) }
  });
}));

platformRoutes.get("/notifications", asyncHandler(async (request, response) => {
  const notificationsList = await database.notification.findMany({
    where: { userId: request.userId },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  const unreadCount = await database.notification.count({ where: { userId: request.userId, readAt: null } });
  response.json({ notifications: notificationsList, unreadCount });
}));

platformRoutes.post("/notifications/read", asyncHandler(async (request, response) => {
  const input = z.object({ ids: z.array(z.string().uuid()).max(50).optional() }).parse(request.body);
  await database.notification.updateMany({
    where: {
      userId: request.userId,
      readAt: null,
      ...(input.ids ? { id: { in: input.ids } } : {})
    },
    data: { readAt: new Date() }
  });
  response.status(204).end();
}));

platformRoutes.post("/notifications/read-all", asyncHandler(async (request, response) => {
  await database.notification.updateMany({
    where: { userId: request.userId, readAt: null },
    data: { readAt: new Date() }
  });
  response.status(204).end();
}));

platformRoutes.post("/notifications/:id/read", asyncHandler(async (request, response) => {
  const id = z.string().uuid().parse(request.params.id);
  await database.notification.updateMany({
    where: { id, userId: request.userId, readAt: null },
    data: { readAt: new Date() }
  });
  response.status(204).end();
}));

platformRoutes.get("/messages/conversations", asyncHandler(async (request, response) => {
  const participants = await database.conversationParticipant.findMany({
    where: { userId: request.userId!, hiddenAt: null },
    include: {
      conversation: {
        include: {
          participants: { where: { hiddenAt: null }, include: { user: { select: { id: true, name: true, username: true, avatarUrl: true } } } },
          messages: { where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 100, select: { id: true, bodyCipher: true, e2eCiphertext: true, e2eNonce: true, e2eAlgorithm: true, senderId: true, createdAt: true } }
        }
      }
    },
    orderBy: { conversation: { updatedAt: "desc" } },
    take: 50
  });
  response.json({
    conversations: participants.map(({ conversation, lastReadAt }) => ({
      id: conversation.id,
      updatedAt: conversation.updatedAt,
      lastReadAt,
      unreadCount: conversation.messages.filter((message) =>
        message.senderId !== request.userId &&
        (!lastReadAt || message.createdAt > lastReadAt)
      ).length,
      participants: conversation.participants.map(({ user }) => user),
      lastMessage: conversation.messages[0] ? serializeMessageRecord({
        id: conversation.messages[0].id,
        senderId: conversation.messages[0].senderId,
        bodyCipher: conversation.messages[0].bodyCipher,
        e2eCiphertext: conversation.messages[0].e2eCiphertext,
        e2eNonce: conversation.messages[0].e2eNonce,
        e2eAlgorithm: conversation.messages[0].e2eAlgorithm,
        createdAt: conversation.messages[0].createdAt
      }) : null
    }))
  });
}));

platformRoutes.post("/messages/conversations", authRateLimit("message-create", 30, 60), asyncHandler(async (request, response) => {
  const input = z.object({ username: z.string().trim().toLowerCase().min(3).max(30).regex(/^[a-z0-9_-]+$/) }).parse(request.body);
  if (input.username === (await database.user.findUnique({ where: { id: request.userId! }, select: { username: true } }))?.username) {
    throw new HttpError(400, "A direct conversation requires another account");
  }
  const recipient = await database.user.findFirst({
    where: { username: input.username, deletedAt: null },
    select: { id: true, name: true, username: true, avatarUrl: true }
  });
  if (!recipient) throw new HttpError(404, "User not found");

  const existing = await database.conversationParticipant.findMany({
    where: { userId: request.userId!, conversation: { participants: { some: { userId: recipient.id } } } },
    include: { conversation: { include: { participants: true } } }
  });
  const conversation = existing.find(({ conversation }) =>
    conversation.participants.length === 2 &&
    conversation.participants.some((participant) => participant.userId === recipient.id)
  )?.conversation;

  if (conversation) {
    await database.conversationParticipant.updateMany({
      where: { conversationId: conversation.id, userId: { in: [request.userId!, recipient.id] } },
      data: { hiddenAt: null }
    });
    response.json({ conversation: { id: conversation.id, participant: recipient } });
    return;
  }

  const created = await database.conversation.create({
    data: {
      participants: {
        create: [{ userId: request.userId! }, { userId: recipient.id }]
      }
    },
    include: { participants: { include: { user: { select: { id: true, name: true, username: true, avatarUrl: true } } } } }
  });
  response.status(201).json({ conversation: { id: created.id, participant: recipient } });
}));

platformRoutes.get("/messages/conversations/:id", asyncHandler(async (request, response) => {
  const conversationId = parseUuidParam(request.params.id, "Conversation ID");
  const membership = await database.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId: request.userId! } },
    include: {
      conversation: {
        include: {
          participants: { where: { hiddenAt: null }, include: { user: { select: { id: true, name: true, username: true, avatarUrl: true } } } },
          messages: { where: { deletedAt: null }, orderBy: { createdAt: "asc" }, take: 100, include: { sender: { select: { id: true, name: true, username: true, avatarUrl: true } } } }
        }
      }
    }
  });
  if (!membership || membership.hiddenAt) throw new HttpError(404, "Conversation not found");
  await database.conversationParticipant.update({
    where: { conversationId_userId: { conversationId, userId: request.userId! } },
    data: { lastReadAt: new Date() }
  });
  response.json({
    conversation: {
      id: membership.conversation.id,
      participants: membership.conversation.participants.map(({ user }) => user),
      messages: membership.conversation.messages.map((message) => serializeMessageRecord(message))
    }
  });
}));

platformRoutes.post("/messages/conversations/:id/messages", authRateLimit("message-send", 60, 60), asyncHandler(async (request, response) => {
  const conversationId = parseUuidParam(request.params.id, "Conversation ID");
  const input = messageCreateSchema.parse(request.body);
  const membership = await database.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId: request.userId! } }
  });
  if (!membership || membership.hiddenAt) throw new HttpError(404, "Conversation not found");
  const isE2e = "e2eCiphertext" in input;
  const message = await database.message.create({
    data: isE2e
      ? {
          conversationId,
          senderId: request.userId!,
          bodyCipher: "",
          e2eCiphertext: input.e2eCiphertext,
          e2eNonce: input.e2eNonce,
          e2eAlgorithm: input.e2eAlgorithm
        }
      : {
          conversationId,
          senderId: request.userId!,
          bodyCipher: encrypt(input.body)
        },
    include: { sender: { select: { id: true, name: true, username: true, avatarUrl: true } } }
  });
  await database.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
  const recipient = await database.conversationParticipant.findFirst({
    where: { conversationId, userId: { not: request.userId! }, hiddenAt: null },
    include: { user: { select: { id: true, inAppNotifications: true } } }
  });
  if (recipient?.user.inAppNotifications) {
    await database.notification.create({
      data: {
        userId: recipient.userId,
        type: "NEW_MESSAGE",
        title: isE2e ? "New encrypted message" : "New private message",
        body: message.sender.name,
        href: `/messages?conversation=${conversationId}`
      }
    });
  }
  response.status(201).json({
    message: {
      id: message.id,
      sender: message.sender,
      body: isE2e ? "" : input.body,
      e2eCiphertext: isE2e ? input.e2eCiphertext : "",
      e2eNonce: isE2e ? input.e2eNonce : "",
      e2eAlgorithm: isE2e ? input.e2eAlgorithm : "",
      createdAt: message.createdAt
    }
  });
}));

platformRoutes.delete("/messages/conversations/:id", asyncHandler(async (request, response) => {
  const conversationId = z.string().uuid().parse(request.params.id);
  const membership = await database.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId: request.userId! } }
  });
  if (!membership) throw new HttpError(404, "Conversation not found");
  await database.conversationParticipant.update({
    where: { conversationId_userId: { conversationId, userId: request.userId! } },
    data: { hiddenAt: new Date() }
  });
  response.status(204).end();
}));

platformRoutes.post("/messages/conversations/:id/read", asyncHandler(async (request, response) => {
  const conversationId = z.string().uuid().parse(request.params.id);
  const membership = await database.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId: request.userId! } }
  });
  if (!membership || membership.hiddenAt) throw new HttpError(404, "Conversation not found");
  await database.conversationParticipant.update({
    where: { conversationId_userId: { conversationId, userId: request.userId! } },
    data: { lastReadAt: new Date() }
  });
  response.status(204).end();
}));

// Canonical /conversations aliases (Part 2 contracts)
platformRoutes.get("/conversations", asyncHandler(async (request, response) => {
  const participants = await database.conversationParticipant.findMany({
    where: { userId: request.userId!, hiddenAt: null },
    include: {
      conversation: {
        include: {
          participants: { where: { hiddenAt: null }, include: { user: { select: { id: true, name: true, username: true, avatarUrl: true } } } },
          messages: { where: { deletedAt: null }, orderBy: { createdAt: "desc" }, take: 50, select: { id: true, bodyCipher: true, e2eCiphertext: true, e2eNonce: true, e2eAlgorithm: true, senderId: true, createdAt: true } }
        }
      }
    },
    orderBy: { conversation: { updatedAt: "desc" } },
    take: 50
  });
  response.json({
    conversations: participants.map(({ conversation, lastReadAt }) => ({
      id: conversation.id,
      updatedAt: conversation.updatedAt,
      lastReadAt,
      unreadCount: conversation.messages.filter((message) =>
        message.senderId !== request.userId && (!lastReadAt || message.createdAt > lastReadAt)
      ).length,
      participants: conversation.participants.map(({ user }) => user),
      lastMessage: conversation.messages[0] ? serializeMessageRecord({
        id: conversation.messages[0].id,
        senderId: conversation.messages[0].senderId,
        bodyCipher: conversation.messages[0].bodyCipher,
        e2eCiphertext: conversation.messages[0].e2eCiphertext,
        e2eNonce: conversation.messages[0].e2eNonce,
        e2eAlgorithm: conversation.messages[0].e2eAlgorithm,
        createdAt: conversation.messages[0].createdAt
      }) : null
    }))
  });
}));

platformRoutes.post("/conversations", authRateLimit("message-create", 30, 60), asyncHandler(async (request, response) => {
  const input = z.object({ username: z.string().trim().toLowerCase().min(3).max(30).regex(/^[a-z0-9_-]+$/) }).parse(request.body);
  const currentUser = await database.user.findUnique({ where: { id: request.userId! }, select: { username: true } });
  if (input.username === currentUser?.username) throw new HttpError(400, "A direct conversation requires another account");
  const recipient = await database.user.findFirst({
    where: { username: input.username, deletedAt: null },
    select: { id: true, name: true, username: true, avatarUrl: true }
  });
  if (!recipient) throw new HttpError(404, "User not found");
  const existing = await database.conversationParticipant.findMany({
    where: { userId: request.userId!, conversation: { participants: { some: { userId: recipient.id } } } },
    include: { conversation: { include: { participants: true } } }
  });
  const found = existing.find(({ conversation }) =>
    conversation.participants.length === 2 &&
    conversation.participants.some((p) => p.userId === recipient.id)
  )?.conversation;
  if (found) {
    await database.conversationParticipant.updateMany({
      where: { conversationId: found.id, userId: { in: [request.userId!, recipient.id] } },
      data: { hiddenAt: null }
    });
    response.json({ conversation: { id: found.id, participant: recipient } });
    return;
  }
  const created = await database.conversation.create({
    data: { participants: { create: [{ userId: request.userId! }, { userId: recipient.id }] } }
  });
  request.log.info({ action: "conversation.create", conversationId: created.id }, "Conversation created");
  response.status(201).json({ conversation: { id: created.id, participant: recipient } });
}));

platformRoutes.get("/conversations/:id/messages", asyncHandler(async (request, response) => {
  const conversationId = parseUuidParam(request.params.id, "Conversation ID");
  const input = z.object({
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(50)
  }).parse(request.query);
  const membership = await database.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId: request.userId! } }
  });
  if (!membership || membership.hiddenAt) throw new HttpError(404, "Conversation not found");
  const [messages, total] = await Promise.all([
    database.message.findMany({
      where: { conversationId, deletedAt: null },
      orderBy: { createdAt: "asc" },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
      include: { sender: { select: { id: true, name: true, username: true, avatarUrl: true } } }
    }),
    database.message.count({ where: { conversationId, deletedAt: null } })
  ]);
  response.json({
    messages: messages.map((message) => serializeMessageRecord(message)),
    pagination: { page: input.page, pageSize: input.pageSize, total, totalPages: Math.ceil(total / input.pageSize) }
  });
}));

platformRoutes.post("/conversations/:id/messages", authRateLimit("message-send", 60, 60), asyncHandler(async (request, response) => {
  const conversationId = parseUuidParam(request.params.id, "Conversation ID");
  const input = messageCreateSchema.parse(request.body);
  const membership = await database.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId: request.userId! } }
  });
  if (!membership || membership.hiddenAt) throw new HttpError(404, "Conversation not found");
  const isE2e = "e2eCiphertext" in input;
  const message = await database.message.create({
    data: isE2e
      ? {
          conversationId,
          senderId: request.userId!,
          bodyCipher: "",
          e2eCiphertext: input.e2eCiphertext,
          e2eNonce: input.e2eNonce,
          e2eAlgorithm: input.e2eAlgorithm
        }
      : {
          conversationId,
          senderId: request.userId!,
          bodyCipher: encrypt(input.body)
        },
    include: { sender: { select: { id: true, name: true, username: true, avatarUrl: true } } }
  });
  await database.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });
  const recipient = await database.conversationParticipant.findFirst({
    where: { conversationId, userId: { not: request.userId! }, hiddenAt: null },
    include: { user: { select: { id: true, inAppNotifications: true } } }
  });
  if (recipient?.user.inAppNotifications) {
    await database.notification.create({
      data: {
        userId: recipient.userId,
        type: "NEW_MESSAGE",
        title: isE2e ? "New encrypted message" : "New private message",
        body: message.sender.name,
        href: `/messages?conversation=${conversationId}`
      }
    });
  }
  request.log.info({ action: "message.send", conversationId, e2e: isE2e }, "Message sent");
  response.status(201).json({
    message: {
      id: message.id,
      sender: message.sender,
      body: isE2e ? "" : input.body,
      e2eCiphertext: isE2e ? input.e2eCiphertext : "",
      e2eNonce: isE2e ? input.e2eNonce : "",
      e2eAlgorithm: isE2e ? input.e2eAlgorithm : "",
      createdAt: message.createdAt
    }
  });
}));

platformRoutes.post("/conversations/:id/read", asyncHandler(async (request, response) => {
  const conversationId = parseUuidParam(request.params.id, "Conversation ID");
  const membership = await database.conversationParticipant.findUnique({
    where: { conversationId_userId: { conversationId, userId: request.userId! } }
  });
  if (!membership || membership.hiddenAt) throw new HttpError(404, "Conversation not found");
  await database.conversationParticipant.update({
    where: { conversationId_userId: { conversationId, userId: request.userId! } },
    data: { lastReadAt: new Date() }
  });
  response.status(204).end();
}));

platformRoutes.get("/dashboard", asyncHandler(async (request, response) => {
  const userId = request.userId!;
  const [investigations, articles, publications, recentArticles] = await Promise.all([
    database.investigation.count({ where: { members: { some: { userId } }, status: { not: "ARCHIVED" } } }),
    database.article.count({ where: { authorId: userId, status: { not: ArticleStatus.ARCHIVED } } }),
    database.publicationMember.count({ where: { userId } }),
    database.article.findMany({
      where: { authorId: userId },
      orderBy: { updatedAt: "desc" },
      take: 5,
      select: { id: true, title: true, status: true, updatedAt: true, publication: { select: { name: true } } }
    })
  ]);
  response.json({ metrics: { investigations, articles, publications }, recentArticles });
}));

platformRoutes.get("/publications", asyncHandler(async (request, response) => {
  const publications = await database.publication.findMany({
    where: { members: { some: { userId: request.userId } } },
    include: { _count: { select: { articles: true } }, members: { where: { userId: request.userId }, select: { role: true } } },
    orderBy: { updatedAt: "desc" }
  });
  response.json({ publications });
}));

platformRoutes.get("/publications/:id/members", asyncHandler(async (request, response) => {
  await requirePublicationRole(request.userId!, request.params.id, [MemberRole.OWNER, MemberRole.EDITOR]);
  const members = await database.publicationMember.findMany({
    where: { publicationId: request.params.id },
    orderBy: [{ role: "asc" }, { createdAt: "asc" }],
    select: {
      role: true,
      createdAt: true,
      user: { select: { id: true, name: true, username: true, email: true } }
    }
  });
  response.json({ members: members.map(({ user, ...membership }) => ({ ...user, ...membership })) });
}));

platformRoutes.post("/publications/:id/members", asyncHandler(async (request, response) => {
  await requirePublicationRole(request.userId!, request.params.id, [MemberRole.OWNER]);
  const input = z.object({
    email: z.string().email().max(254).transform((value) => value.toLowerCase()),
    role: z.enum(["EDITOR", "CONTRIBUTOR", "READER"]).default("CONTRIBUTOR")
  }).parse(request.body);
  const user = await database.user.findUnique({
    where: { email: input.email },
    select: { id: true, name: true, username: true, deletedAt: true }
  });
  if (!user || user.deletedAt) throw new HttpError(404, "No active THANATOS account was found for that email");
  try {
    const membership = await database.publicationMember.create({
      data: { publicationId: request.params.id, userId: user.id, role: input.role },
      select: { role: true, createdAt: true }
    });
    response.status(201).json({ member: { id: user.id, name: user.name, username: user.username, ...membership } });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      throw new HttpError(409, "That account is already a publication member");
    }
    throw error;
  }
}));

platformRoutes.patch("/publications/:id/members/:userId", asyncHandler(async (request, response) => {
  await requirePublicationRole(request.userId!, request.params.id, [MemberRole.OWNER]);
  const input = z.object({ role: z.enum(["EDITOR", "CONTRIBUTOR", "READER"]) }).parse(request.body);
  const publication = await database.publication.findUnique({
    where: { id: request.params.id },
    select: { createdById: true }
  });
  if (!publication) throw new HttpError(404, "Publication not found");
  if (publication.createdById === request.params.userId) {
    throw new HttpError(409, "Transfer publication ownership before changing the owner's role");
  }
  const updated = await database.publicationMember.updateMany({
    where: { publicationId: request.params.id, userId: request.params.userId },
    data: { role: input.role }
  });
  if (updated.count !== 1) throw new HttpError(404, "Publication member not found");
  response.status(204).end();
}));

platformRoutes.delete("/publications/:id/members/:userId", asyncHandler(async (request, response) => {
  await requirePublicationRole(request.userId!, request.params.id, [MemberRole.OWNER]);
  const publication = await database.publication.findUnique({
    where: { id: request.params.id },
    select: { createdById: true }
  });
  if (!publication) throw new HttpError(404, "Publication not found");
  if (publication.createdById === request.params.userId) {
    throw new HttpError(409, "Transfer publication ownership before removing the owner");
  }
  const removed = await database.publicationMember.deleteMany({
    where: { publicationId: request.params.id, userId: request.params.userId }
  });
  if (removed.count !== 1) throw new HttpError(404, "Publication member not found");
  response.status(204).end();
}));

platformRoutes.post("/publications/:id/transfer", asyncHandler(async (request, response) => {
  const input = z.object({ userId: z.string().uuid() }).parse(request.body);
  const publication = await database.publication.findUnique({
    where: { id: request.params.id },
    select: { createdById: true }
  });
  if (!publication || publication.createdById !== request.userId) {
    throw new HttpError(404, "Publication not found");
  }
  if (input.userId === request.userId) throw new HttpError(400, "Choose a different publication member");
  const target = await database.publicationMember.findUnique({
    where: { publicationId_userId: { publicationId: request.params.id, userId: input.userId } },
    select: { role: true, user: { select: { deletedAt: true } } }
  });
  if (!target || target.user.deletedAt || (target.role !== MemberRole.OWNER && target.role !== MemberRole.EDITOR)) {
    throw new HttpError(400, "The new owner must be an active owner or editor of this publication");
  }
  await database.$transaction([
    database.publication.update({
      where: { id: request.params.id },
      data: { createdById: input.userId }
    }),
    database.publicationMember.update({
      where: { publicationId_userId: { publicationId: request.params.id, userId: input.userId } },
      data: { role: MemberRole.OWNER }
    }),
    database.publicationMember.update({
      where: { publicationId_userId: { publicationId: request.params.id, userId: request.userId! } },
      data: { role: MemberRole.EDITOR }
    })
  ]);
  response.status(204).end();
}));

platformRoutes.post("/publications", asyncHandler(async (request, response) => {
  const input = z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().max(2000).default(""),
    editorialPolicy: z.string().max(5000).default(""),
    kind: z.nativeEnum(PublicationKind).default(PublicationKind.GENERAL)
  }).parse(request.body);
  const baseSlug = slugify(input.name);
  let slug = baseSlug;
  for (let suffix = 2; await database.publication.findUnique({ where: { slug }, select: { id: true } }); suffix += 1) {
    slug = `${baseSlug}-${suffix}`;
  }
  const publication = await database.publication.create({
    data: {
      ...input,
      slug,
      createdById: request.userId!,
      members: { create: { userId: request.userId!, role: MemberRole.OWNER } }
    }
  });
  response.status(201).json({ publication });
}));

platformRoutes.patch("/publications/:id", asyncHandler(async (request, response) => {
  await requirePublicationRole(request.userId!, request.params.id, [MemberRole.OWNER, MemberRole.EDITOR]);
  const input = z.object({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().max(2000).optional(),
    editorialPolicy: z.string().max(5000).optional(),
    kind: z.nativeEnum(PublicationKind).optional()
  }).parse(request.body);
  const publication = await database.publication.update({
    where: { id: request.params.id },
    data: input
  });
  response.json({ publication });
}));

platformRoutes.delete("/publications/:id", asyncHandler(async (request, response) => {
  await requirePublicationRole(request.userId!, request.params.id, [MemberRole.OWNER]);
  const articleCount = await database.article.count({ where: { publicationId: request.params.id } });
  if (articleCount) throw new HttpError(409, "A publication with stories cannot be deleted");
  await database.publication.delete({ where: { id: request.params.id } });
  response.status(204).end();
}));

platformRoutes.get("/articles", asyncHandler(async (request, response) => {
  const input = z.object({
    contentType: z.nativeEnum(ContentType).optional()
  }).parse(request.query);
  const articles = await database.article.findMany({
    where: {
      authorId: request.userId,
      ...(input.contentType ? { contentType: input.contentType } : {})
    },
    orderBy: { updatedAt: "desc" },
    include: {
      publication: { select: { id: true, name: true, slug: true } },
      topics: { select: { topic: { select: { name: true, slug: true } } } }
    }
  });
  response.json({
    articles: articles.map(({ bodyCipher, topics, ...article }) => ({
      ...article,
      body: sanitizeArticleBody(decrypt(bodyCipher)),
      topics: topics.map(({ topic }) => topic)
    }))
  });
}));

platformRoutes.post("/articles", asyncHandler(async (request, response) => {
  const input = z.object({
    title: articleTitleSchema.default("Untitled investigation"),
    subtitle: z.string().max(300).optional(),
    excerpt: z.string().max(500).optional(),
    body: z.string().max(100_000).optional(),
    section: z.nativeEnum(EditorialSection).default(EditorialSection.NEWS_REPORTING),
    format: z.nativeEnum(ArticleFormat).default(ArticleFormat.ARTICLE),
    contentType: z.nativeEnum(ContentType).default(ContentType.ARTICLE),
    visibility: z.nativeEnum(ContentVisibility).default(ContentVisibility.PUBLIC),
    typeMetadata: z.record(z.string(), z.any()).default({}),
    publicationId: z.string().uuid().optional(),
    projectId: z.string().uuid().optional(),
    investigationId: z.string().uuid().optional()
  }).parse(request.body);
  if (input.investigationId) await requireInvestigationAccess(request.userId!, input.investigationId);
  if (input.publicationId) {
    await requirePublicationRole(request.userId!, input.publicationId, [MemberRole.OWNER, MemberRole.EDITOR, MemberRole.CONTRIBUTOR]);
  }
  if (input.projectId) {
    const project = await database.researchProject.findFirst({ where: { id: input.projectId, ownerId: request.userId }, select: { id: true } });
    if (!project) throw new HttpError(404, "Research project not found");
  }
  const { body: rawBody, ...rest } = input;
  const sanitizedBody = rawBody ? sanitizeArticleBody(rawBody) : "";
  const sanitizedMetadata = sanitizeArticleMetadata(input.typeMetadata);
  const article = await database.article.create({
    data: {
      ...rest,
      typeMetadata: sanitizedMetadata,
      bodyCipher: sanitizedBody ? encrypt(sanitizedBody) : "",
      slug: `${articleSlugBase(input.title)}-${crypto.randomUUID().slice(0, 8)}`,
      authorId: request.userId!
    }
  });
  response.status(201).json({ article: { ...article, body: sanitizedBody } });
}));

platformRoutes.get("/articles/:id", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({
    where: { id: request.params.id },
    include: {
      references: { include: { source: { select: { id: true, titleCipher: true, type: true, status: true, originalUrlCipher: true } } } },
      referenceLinks: { orderBy: { createdAt: "asc" }, include: { reference: true } },
      topics: { select: { topic: { select: { name: true, slug: true } } } },
      mediaAssets: {
        where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true }
      }
    }
  });
  if (!article) throw new HttpError(404, "Article not found");
  if (article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  const publicationMembership = article.publicationId
    ? await database.publicationMember.findUnique({
      where: { publicationId_userId: { publicationId: article.publicationId, userId: request.userId! } },
      select: { role: true }
    })
    : null;
  const sources = await database.source.findMany({
    where: {
      OR: [
        { createdById: request.userId },
        ...(article.investigationId ? [{ investigations: { some: { investigationId: article.investigationId } } }] : [])
      ]
    },
    select: { id: true, titleCipher: true, type: true, status: true },
    orderBy: { createdAt: "desc" }
  });
  const availableReferences = await database.reference.findMany({
    where: { ownerId: request.userId },
    select: { id: true, title: true, authors: true, year: true, publication: true, volume: true, issue: true, pages: true, publisher: true, doi: true, url: true },
    orderBy: { createdAt: "desc" },
    take: 500
  });
  const { bodyCipher, references, referenceLinks, topics, mediaAssets, ...articleFields } = article;
  response.json({
    article: {
      ...articleFields,
      body: sanitizeArticleBody(decrypt(bodyCipher)),
      coverImageId: mediaAssets[0]?.id ?? null,
      topics: topics.map(({ topic }) => topic),
      canManagePublication: publicationMembership?.role === MemberRole.OWNER || publicationMembership?.role === MemberRole.EDITOR,
      bibliography: referenceLinks.map(({ reference, ...link }) => ({ ...link, reference })),
      references: references.map(({ source, ...reference }) => ({
        ...reference,
        source: {
          ...source,
          title: decrypt(source.titleCipher),
          originalUrl: decrypt(source.originalUrlCipher) || null,
          titleCipher: undefined,
          originalUrlCipher: undefined
        }
      })),
      availableSources: sources.map(({ titleCipher, ...source }) => ({ ...source, title: decrypt(titleCipher) })),
      availableReferences
    }
  });
}));

platformRoutes.get("/articles/:id/submissions", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({ where: { id: request.params.id }, select: { id: true, authorId: true } });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  const submissions = await database.submission.findMany({
    where: { articleId: article.id },
    include: { comments: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } } },
    orderBy: { submittedAt: "desc" }
  });
  response.json({ submissions });
}));

platformRoutes.patch("/articles/:id", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({ where: { id: request.params.id } });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  const editableStatuses: ArticleStatus[] = [
    ArticleStatus.DRAFT,
    ArticleStatus.REVISION_REQUESTED,
    ArticleStatus.PUBLISHED
  ];
  if (!editableStatuses.includes(article.status)) {
    throw new HttpError(409, "Only drafts, requested revisions or published work can be edited");
  }
  const input = z.object({
    title: articleTitleSchema.optional(),
    subtitle: z.string().max(300).optional(),
    excerpt: z.string().max(500).optional(),
    body: z.string().max(100_000).optional(),
    section: z.nativeEnum(EditorialSection).optional(),
    topics: z.array(z.string().trim().min(1).max(60)).max(10).optional(),
    format: z.nativeEnum(ArticleFormat).optional(),
    visibility: z.nativeEnum(ContentVisibility).optional(),
    typeMetadata: z.record(z.string(), z.any()).optional(),
    updatedAt: z.coerce.date().optional()
  }).parse(request.body);
  const sanitizedMetadata = input.typeMetadata === undefined
    ? undefined
    : sanitizeArticleMetadata(input.typeMetadata);
  if (input.updatedAt && input.updatedAt.getTime() !== article.updatedAt.getTime()) {
    throw new HttpError(409, "This draft changed elsewhere. Reload the latest version before saving.");
  }
  const topics = input.topics?.map((name) => ({ name, slug: slugify(name) }));
  if (topics?.some((topic) => !topic.slug)) throw new HttpError(400, "Each topic must contain letters or numbers");
  const uniqueTopics = topics ? [...new Map(topics.map((topic) => [topic.slug, topic])).values()] : undefined;
  const contentChanged = (
    input.title !== undefined && input.title !== article.title ||
    input.subtitle !== undefined && input.subtitle !== article.subtitle ||
    input.excerpt !== undefined && input.excerpt !== article.excerpt ||
    input.body !== undefined && input.body !== sanitizeArticleBody(decrypt(article.bodyCipher))
  );
  const updated = await database.$transaction(async (tx) => {
    if (contentChanged && (article.title !== "Untitled investigation" || article.bodyCipher)) {
      await tx.articleVersion.create({
        data: {
          articleId: article.id,
          authorId: request.userId!,
          title: article.title,
          subtitle: article.subtitle,
          excerpt: article.excerpt,
          bodyCipher: article.bodyCipher
        }
      });
    }
    if (uniqueTopics) {
      const topicRecords = await Promise.all(uniqueTopics.map((topic) => tx.topic.upsert({
        where: { slug: topic.slug },
        update: {},
        create: topic,
        select: { id: true }
      })));
      await tx.articleTopic.deleteMany({ where: { articleId: article.id } });
      if (topicRecords.length) {
        await tx.articleTopic.createMany({
          data: topicRecords.map(({ id }) => ({ articleId: article.id, topicId: id }))
        });
      }
    }
    return tx.article.update({
      where: { id: article.id },
      data: {
        title: input.title,
        subtitle: input.subtitle,
        excerpt: input.excerpt,
        section: input.section,
        format: input.format,
        visibility: input.visibility,
        typeMetadata: sanitizedMetadata,
        ...(input.body !== undefined ? { bodyCipher: encrypt(sanitizeArticleBody(input.body)) } : {})
      },
      include: {
        topics: { select: { topic: { select: { name: true, slug: true } } } },
        mediaAssets: {
          where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: { id: true }
        }
      }
    });
  });

  const { mediaAssets, topics: updatedTopics, ...updatedArticle } = updated;
  response.json({
    article: {
      ...updatedArticle,
      body: sanitizeArticleBody(decrypt(updated.bodyCipher)),
      coverImageId: mediaAssets[0]?.id ?? null,
      topics: updatedTopics.map(({ topic }) => topic)
    }
  });
}));

platformRoutes.post("/articles/:id/duplicate", asyncHandler(async (request, response) => {
  const source = await database.article.findUnique({ where: { id: request.params.id } });
  if (!source || source.authorId !== request.userId) throw new HttpError(404, "Article not found");
  const copy = await database.article.create({
    data: {
      title: `${source.title} (Copy)`.slice(0, 240),
      subtitle: source.subtitle,
      excerpt: source.excerpt,
      bodyCipher: source.bodyCipher,
      contentType: source.contentType,
      visibility: source.visibility,
      typeMetadata: source.typeMetadata as never,
      section: source.section,
      format: source.format,
      publicationId: source.publicationId,
      projectId: source.projectId,
      investigationId: source.investigationId,
      slug: `${slugify(source.title)}-${crypto.randomUUID().slice(0, 8)}`,
      authorId: request.userId!,
      status: ArticleStatus.DRAFT
    }
  });
  request.log.info({ action: "article.duplicate", sourceId: source.id, copyId: copy.id }, "Article duplicated");
  response.status(201).json({ article: { ...copy, body: sanitizeArticleBody(decrypt(copy.bodyCipher)) } });
}));

platformRoutes.post("/articles/:id/archive", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({ where: { id: request.params.id } });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  const updated = await database.article.update({
    where: { id: article.id },
    data: { status: ArticleStatus.ARCHIVED }
  });
  request.log.info({ action: "article.archive", articleId: article.id }, "Article archived");
  response.json({ article: { id: updated.id, status: updated.status } });
}));

platformRoutes.delete("/articles/:id", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({
    where: { id: request.params.id },
    select: { id: true, authorId: true, status: true }
  });
  if (!article || article.authorId !== request.userId) {
    throw new HttpError(404, "Article not found");
  }
  if (article.status !== ArticleStatus.DRAFT && article.status !== ArticleStatus.REVISION_REQUESTED) {
    throw new HttpError(409, "Only drafts or requested revisions can be deleted");
  }
  await database.article.delete({ where: { id: article.id } });
  response.status(204).end();
}));

platformRoutes.post("/articles/:id/references", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({ where: { id: request.params.id }, select: { id: true, authorId: true } });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  const input = z.object({
    sourceId: z.string().uuid(),
    publicLabel: z.string().max(240).default(""),
    publicNote: z.string().max(1000).default(""),
    publicUrl: z.union([z.string().url().max(2048), z.literal("")]).default("").refine((value) => {
      if (!value) return true;
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password;
    }, "Public source URLs must use HTTPS and contain no credentials")
  }).parse(request.body);
  const source = await database.source.findFirst({
    where: {
      id: input.sourceId,
      OR: [
        { createdById: request.userId },
        { investigations: { some: { investigation: { members: { some: { userId: request.userId } } } } } }
      ]
    },
    select: { id: true }
  });
  if (!source) throw new HttpError(404, "Source not found");
  const reference = await database.articleSource.upsert({
    where: { articleId_sourceId: { articleId: article.id, sourceId: input.sourceId } },
    update: { publicLabel: input.publicLabel, publicNote: input.publicNote, publicUrl: input.publicUrl },
    create: { ...input, articleId: article.id }
  });
  response.status(201).json({ reference });
}));

platformRoutes.post("/articles/:id/bibliography", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({
    where: { id: request.params.id },
    select: { id: true, authorId: true, status: true }
  });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  if (article.status !== ArticleStatus.DRAFT && article.status !== ArticleStatus.REVISION_REQUESTED) {
    throw new HttpError(409, "Bibliography can only be edited while the document is a draft");
  }
  const input = z.object({
    referenceId: z.string().uuid(),
    citationKey: z.string().trim().max(80).default("")
  }).parse(request.body);
  const reference = await database.reference.findFirst({
    where: { id: input.referenceId, ownerId: request.userId },
    select: { id: true }
  });
  if (!reference) throw new HttpError(404, "Saved reference not found");
  const link = await database.articleReference.upsert({
    where: { articleId_referenceId: { articleId: article.id, referenceId: reference.id } },
    update: { citationKey: input.citationKey },
    create: { articleId: article.id, referenceId: reference.id, citationKey: input.citationKey },
    include: { reference: true }
  });
  response.status(201).json({ bibliographyItem: link });
}));

platformRoutes.delete("/articles/:id/bibliography/:referenceId", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({
    where: { id: request.params.id },
    select: { id: true, authorId: true, status: true }
  });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  if (article.status !== ArticleStatus.DRAFT && article.status !== ArticleStatus.REVISION_REQUESTED) {
    throw new HttpError(409, "Bibliography can only be edited while the document is a draft");
  }
  await database.articleReference.deleteMany({
    where: { articleId: article.id, referenceId: request.params.referenceId }
  });
  response.status(204).end();
}));

platformRoutes.post("/articles/:id/submit", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({ where: { id: request.params.id } });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  if (!article.publicationId) throw new HttpError(400, "Choose a publication before submitting");
  if (!hasArticleTitle(article.title) || !decrypt(article.bodyCipher).trim()) {
    throw new HttpError(400, "Add a headline and story text before submitting");
  }
  if (article.status !== ArticleStatus.DRAFT && article.status !== ArticleStatus.REVISION_REQUESTED) {
    throw new HttpError(409, "This article cannot be submitted in its current state");
  }
  const input = z.object({ message: z.string().max(2000).default("") }).parse(request.body);
  const submission = await database.$transaction(async (tx) => {
    const created = await tx.submission.create({
      data: { articleId: article.id, publicationId: article.publicationId!, submittedById: request.userId!, message: input.message }
    });
    await tx.article.update({ where: { id: article.id }, data: { status: ArticleStatus.SUBMITTED } });
    return created;
  });
  const editors = await database.publicationMember.findMany({
    where: { publicationId: article.publicationId, role: { in: [MemberRole.OWNER, MemberRole.EDITOR] } },
    select: { userId: true, user: { select: { email: true } } }
  });
  if (editors.length) {
    await database.notification.createMany({
      data: editors.map(({ userId }) => ({
        userId,
        type: "SUBMISSION_CREATED",
        title: "A new story was submitted",
        body: article.title,
        href: "/editorial"
      }))
    });
    for (const editor of editors) {
      try {
        await sendEditorialEmail(
          editor.user.email,
          "A new THANATOS story was submitted",
          `“${article.title}” was submitted for editorial review.`,
          new URL("/editorial", env.WEB_ORIGIN).toString()
        );
      } catch (error) {
        request.log.error({ errorCode: error instanceof Error ? error.name : "UnknownEmailError" }, "Editorial submission email could not be sent");
      }
    }
  }
  await getNotificationsQueue().add("submission-created", { submissionId: submission.id, publicationId: article.publicationId });
  response.status(201).json({ submission });
}));

platformRoutes.get("/submissions", asyncHandler(async (request, response) => {
  const submissions = await database.submission.findMany({
    where: { submittedById: request.userId },
    include: {
      publication: { select: { id: true, name: true, slug: true } },
      article: { select: { id: true, title: true, subtitle: true, excerpt: true, status: true } },
      comments: {
        orderBy: { createdAt: "desc" },
        include: { author: { select: { name: true } } }
      }
    },
    orderBy: { submittedAt: "desc" }
  });
  response.json({ submissions });
}));

platformRoutes.get("/editorial/submissions", asyncHandler(async (request, response) => {
  const input = z.object({
    status: z.enum(["SUBMITTED", "IN_REVIEW", "REVISION_REQUESTED", "APPROVED", "REJECTED", "PUBLISHED"]).optional(),
    publicationId: z.string().uuid().optional(),
    q: z.string().trim().max(100).optional()
  }).parse(request.query);
  const memberships = await database.publicationMember.findMany({
    where: { userId: request.userId, role: { in: [MemberRole.OWNER, MemberRole.EDITOR] } },
    select: { publicationId: true }
  });
  const allowedPublicationIds = memberships.map(({ publicationId }) => publicationId);
  const targetIds = input.publicationId
    ? allowedPublicationIds.filter((id) => id === input.publicationId)
    : allowedPublicationIds;
  const submissions = await database.submission.findMany({
    where: {
      publicationId: { in: targetIds },
      ...(input.status ? { status: input.status as SubmissionStatus } : {}),
      ...(input.q ? { article: { title: { contains: input.q, mode: "insensitive" } } } : {})
    },
    include: {
      publication: {
        select: {
          id: true,
          name: true,
          slug: true,
          members: {
            where: { role: { in: [MemberRole.OWNER, MemberRole.EDITOR] } },
            select: { user: { select: { id: true, name: true, username: true } }, role: true }
          }
        }
      },
      article: { select: { id: true, slug: true, contentType: true, status: true, title: true, subtitle: true, excerpt: true, bodyCipher: true, author: { select: { name: true, username: true } } } },
      comments: { include: { author: { select: { name: true } } }, orderBy: { createdAt: "desc" } }
    },
    orderBy: { submittedAt: "desc" }
  });
  response.json({
    submissions: submissions.map(({ article, publication, ...submission }) => ({
      ...submission,
      publication: {
        id: publication.id,
        name: publication.name,
        slug: publication.slug,
        editors: publication.members.map((m) => ({ ...m.user, role: m.role }))
      },
      article: { ...article, body: decrypt(article.bodyCipher), bodyCipher: undefined }
    }))
  });
}));

platformRoutes.patch("/editorial/submissions/:id", asyncHandler(async (request, response) => {
  const input = z.object({
    status: z.enum(["IN_REVIEW", "REVISION_REQUESTED", "APPROVED", "REJECTED", "REOPENED"]),
    comment: z.string().max(5000).optional()
  }).parse(request.body);
  const submission = await database.submission.findUnique({ where: { id: request.params.id } });
  if (!submission) throw new HttpError(404, "Submission not found");
  await requirePublicationRole(request.userId!, submission.publicationId, [MemberRole.OWNER, MemberRole.EDITOR]);
  const normalizedStatus = input.status === "REOPENED" ? "IN_REVIEW" : input.status;
  const status = normalizedStatus as SubmissionStatus;
  const articleStatus = ({
    IN_REVIEW: ArticleStatus.IN_REVIEW,
    REVISION_REQUESTED: ArticleStatus.REVISION_REQUESTED,
    APPROVED: ArticleStatus.APPROVED,
    REJECTED: ArticleStatus.DRAFT
  } satisfies Record<typeof normalizedStatus, ArticleStatus>)[normalizedStatus];
  const updated = await database.$transaction(async (tx) => {
    const changed = await tx.submission.update({ where: { id: submission.id }, data: { status } });
    await tx.article.update({ where: { id: submission.articleId }, data: { status: articleStatus } });
    if (input.comment) {
      await tx.reviewComment.create({
        data: { submissionId: submission.id, authorId: request.userId!, content: input.comment }
      });
    }
    return changed;
  });
  await database.notification.create({
    data: {
      userId: submission.submittedById,
      type: "SUBMISSION_UPDATED",
      title: "Editorial review updated",
      body: status.replaceAll("_", " "),
      href: `/studio/articles/${submission.articleId}`
    }
  });
  const reviewArticle = await database.article.findUnique({
    where: { id: submission.articleId },
    select: { title: true, author: { select: { email: true } } }
  });
  if (reviewArticle) {
    try {
      await sendEditorialEmail(
        reviewArticle.author.email,
        "Your THANATOS submission has an update",
        `The editorial status changed to ${status.replaceAll("_", " ").toLowerCase()}.`,
        new URL(`/studio/articles/${submission.articleId}`, env.WEB_ORIGIN).toString()
      );
    } catch (error) {
      request.log.error({ errorCode: error instanceof Error ? error.name : "UnknownEmailError" }, "Editorial decision email could not be sent");
    }
  }
  await getNotificationsQueue().add("submission-updated", { submissionId: submission.id, status });
  response.json({ submission: updated });
}));

platformRoutes.post("/editorial/submissions/:id/assign", asyncHandler(async (request, response) => {
  const input = z.object({
    reviewerId: z.string().uuid().optional(),
    reviewerEmail: z.string().email().max(254).optional()
  }).refine((value) => value.reviewerId || value.reviewerEmail, "Choose a reviewer").parse(request.body);
  const submission = await database.submission.findUnique({
    where: { id: request.params.id },
    select: { id: true, publicationId: true, articleId: true }
  });
  if (!submission) throw new HttpError(404, "Submission not found");
  await requirePublicationRole(request.userId!, submission.publicationId, [MemberRole.OWNER, MemberRole.EDITOR]);
  const reviewer = await database.publicationMember.findFirst({
    where: {
      publicationId: submission.publicationId,
      role: { in: [MemberRole.OWNER, MemberRole.EDITOR] },
      ...(input.reviewerId ? { userId: input.reviewerId } : { user: { email: input.reviewerEmail!.toLowerCase() } })
    },
    select: { userId: true, user: { select: { email: true } } }
  });
  if (!reviewer) throw new HttpError(400, "Reviewer must be an owner or editor of this publication");
  await database.submission.update({
    where: { id: submission.id },
    data: { assignedEditorId: reviewer.userId, status: SubmissionStatus.IN_REVIEW }
  });
  await database.article.update({ where: { id: submission.articleId }, data: { status: ArticleStatus.IN_REVIEW } });
  await database.notification.create({
    data: {
      userId: reviewer.userId,
      type: "REVIEW_ASSIGNED",
      title: "A submission was assigned to you",
      body: "Open the editorial desk to begin review.",
      href: "/editorial"
    }
  });
  try {
    await sendEditorialEmail(
      reviewer.user.email,
      "A THANATOS review was assigned to you",
      "A submission has been assigned to you for editorial review.",
      new URL("/editorial", env.WEB_ORIGIN).toString()
    );
  } catch (error) {
    request.log.error({ errorCode: error instanceof Error ? error.name : "UnknownEmailError" }, "Reviewer assignment email could not be sent");
  }
  await getNotificationsQueue().add("submission-assigned", { submissionId: submission.id, reviewerId: reviewer.userId });
  response.status(204).end();
}));

platformRoutes.get("/articles/:id/versions", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({
    where: { id: request.params.id },
    select: { id: true, authorId: true, publicationId: true }
  });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  const versions = await database.articleVersion.findMany({
    where: { articleId: article.id },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } }
  });
  response.json({
    versions: versions.map(({ bodyCipher, ...version }) => ({
      ...version,
      body: sanitizeArticleBody(decrypt(bodyCipher))
    }))
  });
}));

platformRoutes.post("/articles/:id/preview", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({
    where: { id: request.params.id },
    include: {
      author: { select: { name: true, username: true, avatarUrl: true } },
      publication: { select: { name: true, slug: true } },
      topics: { select: { topic: { select: { name: true, slug: true } } } },
      references: { select: { publicLabel: true, publicNote: true, publicUrl: true } },
      mediaAssets: {
        where: { purpose: MediaPurpose.ARTICLE_IMAGE, isCover: true, scanState: FileScanState.CLEARED },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { id: true }
      }
    }
  });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  response.json({
    article: {
      id: article.id,
      title: article.title,
      subtitle: article.subtitle,
      excerpt: article.excerpt,
      body: sanitizeArticleBody(decrypt(article.bodyCipher)),
      contentType: article.contentType,
      typeMetadata: sanitizeArticleMetadata(article.typeMetadata),
      coverImageId: article.mediaAssets[0]?.id ?? null,
      section: article.section,
      format: article.format,
      status: article.status,
      author: article.author,
      publication: article.publication,
      topics: article.topics.map(({ topic }) => topic),
      references: article.references
    }
  });
}));

platformRoutes.post("/articles/:id/schedule", asyncHandler(async (request, response) => {
  const input = z.object({ scheduledAt: z.coerce.date() }).parse(request.body);
  if (input.scheduledAt.getTime() <= Date.now()) throw new HttpError(400, "Scheduled time must be in the future");
  const article = await database.article.findUnique({
    where: { id: request.params.id },
    select: { id: true, authorId: true, publicationId: true, status: true }
  });
  if (!article || article.authorId !== request.userId) throw new HttpError(404, "Article not found");
  if (article.status !== ArticleStatus.APPROVED) throw new HttpError(409, "Only approved articles can be scheduled");
  await requirePublicationRole(request.userId!, article.publicationId!, [MemberRole.OWNER, MemberRole.EDITOR]);
  await database.article.update({
    where: { id: article.id },
    data: { status: ArticleStatus.SCHEDULED, scheduledAt: input.scheduledAt }
  });
  await getNotificationsQueue().add("schedule-publish", { articleId: article.id }, {
    delay: Math.max(input.scheduledAt.getTime() - Date.now(), 0)
  });
  response.json({ article: { id: article.id, status: "SCHEDULED", scheduledAt: input.scheduledAt } });
}));

platformRoutes.post("/articles/:id/publish", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({ where: { id: request.params.id } });
  if (!article) throw new HttpError(404, "Article not found");
  if (article.authorId !== request.userId) {
    if (!article.publicationId) throw new HttpError(404, "Article not found");
    await requirePublicationRole(request.userId!, article.publicationId, [MemberRole.OWNER, MemberRole.EDITOR]);
  }
  const pubRecord = article.publicationId
    ? await database.publication.findUnique({ where: { id: article.publicationId }, select: { slug: true } })
    : null;
  if (article.status === ArticleStatus.PUBLISHED) {
    response.json({
      article: {
        id: article.id,
        slug: article.slug,
        contentType: article.contentType,
        publishedAt: article.publishedAt,
        publication: pubRecord
      }
    });
    return;
  }
  if (article.publicationId && article.status !== ArticleStatus.APPROVED) {
    throw new HttpError(409, "An editor must approve this article before publication");
  }
  if (!article.publicationId && article.status !== ArticleStatus.DRAFT && article.status !== ArticleStatus.APPROVED) {
    throw new HttpError(409, "Only drafts or approved work can be published");
  }
  if (!hasArticleTitle(article.title) || !decrypt(article.bodyCipher).trim()) {
    throw new HttpError(400, "Add a headline and story text before publishing");
  }
  const published = await database.$transaction(async (tx) => {
    const updated = await tx.article.update({
      where: { id: article.id },
      data: { status: ArticleStatus.PUBLISHED, publishedAt: new Date() }
    });
    await tx.submission.updateMany({
      where: { articleId: article.id, status: SubmissionStatus.APPROVED },
      data: { status: SubmissionStatus.PUBLISHED }
    });
    await tx.articleVersion.create({
      data: {
        articleId: article.id, authorId: request.userId!, title: article.title,
        subtitle: article.subtitle, excerpt: article.excerpt, bodyCipher: article.bodyCipher
      }
    });
    await tx.feedEventOutbox.create({
      data: {
        eventType: "article.published",
        payload: { articleId: article.id, authorId: request.userId, publicationId: article.publicationId }
      }
    });
    return updated;
  });
  const authorFollowers = await database.authorFollow.findMany({
    where: { authorId: article.authorId },
    include: { follower: { select: { id: true, inAppNotifications: true } } }
  });
  let publicationFollowers: { id: string; inAppNotifications: boolean }[] = [];
  let publicationSlug = "";
  if (article.publicationId) {
    const [followers, publication] = await Promise.all([
      database.publicationFollow.findMany({
        where: { publicationId: article.publicationId },
        include: { user: { select: { id: true, inAppNotifications: true } } }
      }),
      database.publication.findUnique({
        where: { id: article.publicationId },
        select: { slug: true }
      })
    ]);
    publicationFollowers = followers.map(({ user }) => user);
    publicationSlug = publication?.slug || "";
  }
  const recipientIds = new Set([
    ...authorFollowers.filter(({ follower }) => follower.inAppNotifications).map(({ follower }) => follower.id),
    ...publicationFollowers.filter(({ inAppNotifications }) => inAppNotifications).map(({ id }) => id)
  ]);
  recipientIds.delete(request.userId!);
  if (recipientIds.size) {
    const href = publicationSlug
      ? `/article/${publicationSlug}/${published.slug}`
      : `/articles/${published.slug}`;
    await database.notification.createMany({
      data: [...recipientIds].map((userId) => ({
        userId,
        type: "NEW_PUBLICATION",
        title: "New work from someone you follow",
        body: article.title,
        href
      }))
    });
  }
  request.log.info({ action: "article.publish", articleId: published.id }, "Article published");
  response.status(200).json({
    article: {
      id: published.id,
      slug: published.slug,
      contentType: published.contentType,
      publishedAt: published.publishedAt,
      publication: pubRecord
    }
  });
}));

platformRoutes.post("/articles/:id/unpublish", asyncHandler(async (request, response) => {
  const article = await database.article.findUnique({ where: { id: request.params.id } });
  if (!article || !article.publicationId) throw new HttpError(404, "Article not found");
  await requirePublicationRole(request.userId!, article.publicationId, [MemberRole.OWNER, MemberRole.EDITOR]);
  if (article.status !== ArticleStatus.PUBLISHED) {
    throw new HttpError(409, "Only a published article can be unpublished");
  }
  const archived = await database.$transaction(async (tx) => {
    const updated = await tx.article.update({
      where: { id: article.id },
      data: { status: ArticleStatus.ARCHIVED }
    });
    await tx.feedEventOutbox.create({
      data: {
        eventType: "article.unpublished",
        payload: { articleId: article.id, actorId: request.userId, publicationId: article.publicationId }
      }
    });
    return updated;
  });
  response.json({ article: { id: archived.id, status: archived.status } });
}));

platformRoutes.post("/articles/:id/corrections", asyncHandler(async (request, response) => {
  const input = z.object({
    category: z.enum(["TYPOGRAPHICAL", "FACTUAL", "CLARIFICATION", "UPDATED_INFORMATION", "RETRACTION"]),
    description: z.string().trim().min(10).max(5000),
    revisedBody: z.string().max(100_000).optional()
  }).parse(request.body);
  const article = await database.article.findUnique({ where: { id: request.params.id } });
  if (!article || article.status !== ArticleStatus.PUBLISHED || !article.publicationId) {
    throw new HttpError(404, "Published article not found");
  }
  const owns = article.authorId === request.userId;
  if (!owns) await requirePublicationRole(request.userId!, article.publicationId, [MemberRole.OWNER, MemberRole.EDITOR]);
  const correction = await database.$transaction(async (tx) => {
    if (input.revisedBody !== undefined) {
      await tx.articleVersion.create({
        data: {
          articleId: article.id, authorId: request.userId!, title: article.title,
          subtitle: article.subtitle, excerpt: article.excerpt, bodyCipher: article.bodyCipher
        }
      });
      await tx.article.update({ where: { id: article.id }, data: { bodyCipher: encrypt(sanitizeArticleBody(input.revisedBody)) } });
    }
    return tx.correction.create({
      data: { category: input.category, description: input.description, articleId: article.id, authorId: request.userId! }
    });
  });
  response.status(201).json({ correction });
}));

platformRoutes.get("/authors/:username", asyncHandler(async (request, response) => {
  const author = await database.user.findFirst({
    where: {
      username: request.params.username,
      deletedAt: null,
      profileVisibility: { not: "PRIVATE" }
    },
    select: { name: true, username: true, avatarUrl: true, articles: {
      where: { status: ArticleStatus.PUBLISHED, visibility: ContentVisibility.PUBLIC },
      orderBy: { publishedAt: "desc" },
      select: { id: true, title: true, slug: true, subtitle: true, excerpt: true, publishedAt: true, publication: { select: { name: true, slug: true } } }
    } }
  });
  if (!author) throw new HttpError(404, "Author not found");
  response.json({ author });
}));
