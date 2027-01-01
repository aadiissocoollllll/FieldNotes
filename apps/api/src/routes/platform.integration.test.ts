import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import cookieParser from "cookie-parser";
import express from "express";
import test from "node:test";

const testDatabaseUrl = process.env.AUTH_TEST_DATABASE_URL;
const testRedisUrl = process.env.AUTH_TEST_REDIS_URL;

test("workspace CRUD, publication ownership transfer, publishing, and public visibility", {
  skip: !testDatabaseUrl || !testRedisUrl
}, async () => {
  process.env.NODE_ENV = "test";
  process.env.DATABASE_URL = testDatabaseUrl!;
  process.env.REDIS_URL = testRedisUrl!;
  process.env.GOOGLE_REDIRECT_URI ||= "http://localhost:4000/api/v1/auth/google/callback";
  process.env.SESSION_SECRET ||= "integration-test-session-secret-long-enough";
  process.env.ENCRYPTION_KEY ||= Buffer.alloc(32, 7).toString("base64");

  const [{ database }, { issueSession }, { platformRoutes }, { investigationRoutes }, { closeQueues }, { closeAuthRateLimit }, { ArticleStatus, ContentVisibility, MemberRole, SubmissionStatus }] = await Promise.all([
    import("../config/database"),
    import("../middleware/authenticate"),
    import("./platform.routes"),
    import("./investigation.routes"),
    import("../config/queue"),
    import("../config/auth-rate-limit"),
    import("../generated/prisma/client")
  ]);
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.post("/__test/session/:userId", async (request, response, next) => {
    try {
      await issueSession(request.params.userId, response);
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });
  app.use("/api/v1/investigations", investigationRoutes);
  app.use("/api/v1", platformRoutes);
  const server = app.listen(0);
  const fixture = randomUUID().replaceAll("-", "");
  const ownerEmail = `owner-${fixture}@example.invalid`;
  const editorEmail = `editor-${fixture}@example.invalid`;
  const readerEmail = `reader-${fixture}@example.invalid`;
  let ownerId = "";
  let editorId = "";
  let readerId = "";
  let publicationId = "";
  let privatePublicationId = "";
  let privateTopicId = "";

  try {
    await new Promise<void>((resolve, reject) => {
      server.once("listening", resolve);
      server.once("error", reject);
    });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const origin = `http://127.0.0.1:${address.port}`;
    const request = async (path: string, method: string, body?: object, cookie?: string) => {
      return fetch(`${origin}${path}`, {
        method,
        headers: {
          ...(body ? { "content-type": "application/json" } : {}),
          ...(cookie ? { cookie } : {})
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
        signal: AbortSignal.timeout(15_000)
      });
    };
    const owner = await database.user.create({
      data: {
        email: ownerEmail,
        username: `owner_${fixture.slice(0, 20)}`,
        name: "Flow Test Owner",
        emailVerified: true
      }
    });
    ownerId = owner.id;
    const editor = await database.user.create({
      data: {
        email: editorEmail,
        username: `editor_${fixture.slice(0, 20)}`,
        name: "Flow Test Editor",
        emailVerified: true
      }
    });
    editorId = editor.id;
    const reader = await database.user.create({
      data: {
        email: readerEmail,
        username: `reader_${fixture.slice(0, 20)}`,
        name: "Flow Test Reader",
        emailVerified: true
      }
    });
    readerId = reader.id;
    const publication = await database.publication.create({
      data: {
        name: `Flow Test ${fixture.slice(0, 6)}`,
        slug: `flow-test-${fixture}`,
        createdById: owner.id,
        members: { create: { userId: owner.id, role: MemberRole.OWNER } }
      }
    });
    publicationId = publication.id;
    const directorySearch = await request(`/api/v1/public/publications?q=${encodeURIComponent(publication.name)}&kind=GENERAL`, "GET");
    const directoryResult = await directorySearch.json() as { publications: { id: string }[]; pagination: { total: number } };
    assert.equal(directorySearch.status, 200);
    assert.equal(directoryResult.pagination.total, 1);
    assert.equal(directoryResult.publications[0]?.id, publication.id);
    const ownerSessionResponse = await request(`/__test/session/${owner.id}`, "POST");
    const ownerCookie = ownerSessionResponse.headers.get("set-cookie")?.split(";")[0];
    assert.equal(ownerSessionResponse.status, 204);
    assert.ok(ownerCookie);
    const editorSessionResponse = await request(`/__test/session/${editor.id}`, "POST");
    const editorCookie = editorSessionResponse.headers.get("set-cookie")?.split(";")[0];
    assert.ok(editorCookie);
    const readerSessionResponse = await request(`/__test/session/${reader.id}`, "POST");
    const readerCookie = readerSessionResponse.headers.get("set-cookie")?.split(";")[0];
    assert.ok(readerCookie);
    const privatePublication = await database.publication.create({
      data: {
        name: `Private-only ${fixture}`,
        slug: `private-only-${fixture}`,
        createdById: reader.id,
        members: { create: { userId: reader.id, role: MemberRole.OWNER } }
      }
    });
    privatePublicationId = privatePublication.id;
    const privateTopic = await database.topic.create({
      data: { name: `Private topic ${fixture}`, slug: `private-topic-${fixture}` }
    });
    privateTopicId = privateTopic.id;
    const privateArticle = await database.article.create({
      data: {
        publicationId: privatePublication.id,
        authorId: reader.id,
        title: `Private article ${fixture}`,
        slug: `private-${fixture}`,
        status: ArticleStatus.PUBLISHED,
        visibility: ContentVisibility.PRIVATE,
        publishedAt: new Date(),
        topics: { create: { topicId: privateTopic.id } }
      }
    });

    const privateTopicLookup = await request(`/api/v1/public/topics/${privateTopic.slug}`, "GET");
    assert.equal(privateTopicLookup.status, 404);
    const privateTopicSearch = await request(`/api/v1/public/search?q=${encodeURIComponent(privateTopic.name)}&type=topics`, "GET");
    assert.ok(!((await privateTopicSearch.json() as { topics: { slug: string }[] }).topics.some(({ slug }) => slug === privateTopic.slug)));
    const privatePublicationSearch = await request(`/api/v1/public/search?q=${encodeURIComponent(privatePublication.name)}&type=publications`, "GET");
    assert.ok(!((await privatePublicationSearch.json() as { publications: { slug: string }[] }).publications.some(({ slug }) => slug === privatePublication.slug)));
    const privateAuthorSearch = await request(`/api/v1/public/search?q=${encodeURIComponent(reader.username)}&type=authors`, "GET");
    assert.ok(!((await privateAuthorSearch.json() as { authors: { username: string }[] }).authors.some(({ username }) => username === reader.username)));
    const privateAuthorArticles = await request(`/api/v1/authors/${reader.username}`, "GET", undefined, editorCookie);
    assert.equal(privateAuthorArticles.status, 200);
    assert.ok(!((await privateAuthorArticles.json() as { author: { articles: { id: string }[] } }).author.articles.some(({ id }) => id === privateArticle.id)));
    assert.equal((await request(`/api/v1/public/articles/${privatePublication.slug}/${privateArticle.slug}`, "GET")).status, 404);

    const investigationResponse = await request("/api/v1/investigations", "POST", {
      title: "Record request follow-up",
      description: "Track the source work."
    }, ownerCookie);
    assert.equal(investigationResponse.status, 201);
    const { investigation } = await investigationResponse.json() as { investigation: { id: string } };
    const noteResponse = await request(`/api/v1/investigations/${investigation.id}/notes`, "POST", {
      title: "Initial note",
      content: "Check the response log."
    }, ownerCookie);
    assert.equal(noteResponse.status, 201);
    const { note } = await noteResponse.json() as { note: { id: string } };
    const updateNote = await request(`/api/v1/investigations/${investigation.id}/notes/${note.id}`, "PATCH", {
      title: "Updated note",
      content: "Verify the final response."
    }, ownerCookie);
    assert.equal(updateNote.status, 200);
    const otherUserCanRead = await request(`/api/v1/investigations/${investigation.id}`, "GET", undefined, editorCookie);
    assert.equal(otherUserCanRead.status, 404);
    const deleteNote = await request(`/api/v1/investigations/${investigation.id}/notes/${note.id}`, "DELETE", undefined, ownerCookie);
    assert.equal(deleteNote.status, 204);
    const deleteInvestigation = await request(`/api/v1/investigations/${investigation.id}`, "DELETE", undefined, ownerCookie);
    assert.equal(deleteInvestigation.status, 204);
    assert.equal((await request(`/api/v1/investigations/${investigation.id}`, "GET", undefined, ownerCookie)).status, 404);

    const articleResponse = await request("/api/v1/articles", "POST", {
      title: "Public record test",
      publicationId: publication.id
    }, ownerCookie);
    assert.equal(articleResponse.status, 201);
    const { article } = await articleResponse.json() as { article: { id: string; slug: string } };
    const updateArticle = await request(`/api/v1/articles/${article.id}`, "PATCH", {
      title: "Published record test",
      subtitle: "A traceable result",
      excerpt: "A test of draft visibility and publishing.",
      body: "Evidence and context.",
      topics: ["Open Records"]
    }, ownerCookie);
    assert.equal(updateArticle.status, 200);
    const draftFeed = await request(`/api/v1/public/articles?publication=${publication.slug}`, "GET");
    assert.equal((await draftFeed.json() as { pagination: { total: number } }).pagination.total, 0);
    const prematurePublish = await request(`/api/v1/articles/${article.id}/publish`, "POST", {}, ownerCookie);
    assert.equal(prematurePublish.status, 409);
    await database.$transaction([
      database.article.update({ where: { id: article.id }, data: { status: ArticleStatus.APPROVED } }),
      database.submission.create({
        data: {
          articleId: article.id,
          publicationId: publication.id,
          submittedById: owner.id,
          status: SubmissionStatus.APPROVED
        }
      })
    ]);
    const publishedResponse = await request(`/api/v1/articles/${article.id}/publish`, "POST", {}, ownerCookie);
    assert.equal(publishedResponse.status, 200);
    assert.equal((await database.submission.findFirstOrThrow({ where: { articleId: article.id } })).status, SubmissionStatus.PUBLISHED);
    const publishedFeed = await request(`/api/v1/public/articles?publication=${publication.slug}`, "GET");
    const publicResult = await publishedFeed.json() as { articles: { slug: string; author: { name: string } }[]; pagination: { total: number } };
    assert.equal(publicResult.pagination.total, 1);
    assert.equal(publicResult.articles[0].slug, article.slug);
    assert.equal(publicResult.articles[0].author.name, "Flow Test Owner");
    const publicArticle = await request(`/api/v1/public/articles/${publication.slug}/${article.slug}`, "GET");
    assert.equal(publicArticle.status, 200);
    const publicationPage = await request(`/api/v1/public/publications/${publication.slug}`, "GET");
    assert.ok(((await publicationPage.json() as { publication: { articles: { slug: string }[] } }).publication.articles).some(({ slug }) => slug === article.slug));
    const authorArticles = await request(`/api/v1/public/articles?author=${owner.username}`, "GET");
    assert.ok(((await authorArticles.json() as { articles: { slug: string }[] }).articles).some(({ slug }) => slug === article.slug));
    const articleSearch = await request(`/api/v1/public/search?q=${encodeURIComponent("Published record test")}&type=articles`, "GET");
    assert.ok(((await articleSearch.json() as { articles: { slug: string }[] }).articles).some(({ slug }) => slug === article.slug));
    assert.equal((await request(`/api/v1/authors/${owner.username}/follow`, "POST", {}, readerCookie)).status, 201);
    assert.equal((await request(`/api/v1/publications/${publication.id}/follow`, "POST", {}, readerCookie)).status, 201);
    assert.equal((await request("/api/v1/users/follow", "POST", { kind: "author", value: owner.username }, readerCookie)).status, 201);
    assert.equal((await request("/api/v1/users/follow", "POST", { kind: "publication", value: publication.slug }, readerCookie)).status, 201);
    assert.equal(await database.notification.count({
      where: { userId: owner.id, type: "NEW_FOLLOWER", href: `/authors/${owner.username}` }
    }), 1);
    assert.equal(await database.notification.count({
      where: { userId: owner.id, type: "PUBLICATION_FOLLOW", href: `/publications/${publication.slug}` }
    }), 1);
    const followedArticleFeed = await request("/api/v1/reader/feed", "GET", undefined, readerCookie);
    assert.equal(((await followedArticleFeed.json() as { articles: { id: string }[] }).articles.filter(({ id }) => id === article.id)).length, 1);
    const personalDraftResponse = await request("/api/v1/articles", "POST", {
      title: `Personal public report ${fixture.slice(0, 8)}`,
      contentType: "STORY",
      section: "NEWS_REPORTING"
    }, ownerCookie);
    assert.equal(personalDraftResponse.status, 201);
    const { article: personalDraft } = await personalDraftResponse.json() as { article: { id: string; slug: string } };
    assert.equal((await request(`/api/v1/articles/${personalDraft.id}`, "PATCH", {
      excerpt: "A direct public post from a reporter.",
      body: "A first-person report with source notes and a clear section.",
      topics: ["Personal Reporting"]
    }, ownerCookie)).status, 200);
    assert.equal((await request(`/api/v1/articles/${personalDraft.id}/publish`, "POST", {}, ownerCookie)).status, 200);
    const personalFeed = await request(`/api/v1/public/articles?author=${owner.username}&section=NEWS_REPORTING`, "GET");
    const personalFeedResult = await personalFeed.json() as { articles: { id: string; publication: null }[] };
    assert.ok(personalFeedResult.articles.some((item) => item.id === personalDraft.id && item.publication === null));
    const editorialDiscovery = await request(`/api/v1/public/articles?tab=editorial&author=${owner.username}`, "GET");
    assert.ok(((await editorialDiscovery.json() as { articles: { id: string }[] }).articles).some(({ id }) => id === personalDraft.id));
    assert.equal((await request("/api/v1/public/topics/personal-reporting", "GET")).status, 200);
    const sitemapResponse = await request("/api/v1/public/sitemap?page=1&pageSize=100", "GET");
    const sitemap = await sitemapResponse.json() as {
      articles: { slug: string; contentType: string; publication: { slug: string } | null }[];
    };
    assert.equal(sitemapResponse.status, 200);
    assert.ok(sitemap.articles.some((item) => item.slug === article.slug && item.publication?.slug === publication.slug));
    assert.ok(sitemap.articles.some((item) => item.slug === personalDraft.slug && item.contentType === "STORY" && item.publication === null));

    assert.equal((await request("/api/v1/reader/recommendations", "GET")).status, 401);
    const recommendationsResponse = await request("/api/v1/reader/recommendations", "GET", undefined, readerCookie);
    assert.equal(recommendationsResponse.status, 200);
    const recommendations = await recommendationsResponse.json() as {
      articles: { id: string; recommendationReason: string }[];
    };
    assert.ok(recommendations.articles.some(({ id }) => id === article.id));
    assert.ok(recommendations.articles.every(({ recommendationReason }) => recommendationReason.length > 0));

    const whitePaperResponse = await request("/api/v1/articles", "POST", {
      title: "Filtered white paper",
      contentType: "WHITE_PAPER"
    }, ownerCookie);
    const researchPaperResponse = await request("/api/v1/articles", "POST", {
      title: "Filtered research paper",
      contentType: "RESEARCH_PAPER"
    }, ownerCookie);
    assert.equal(whitePaperResponse.status, 201);
    assert.equal(researchPaperResponse.status, 201);
    const { article: whitePaper } = await whitePaperResponse.json() as { article: { id: string } };
    const { article: researchPaper } = await researchPaperResponse.json() as { article: { id: string } };
    const whitePapersResponse = await request("/api/v1/articles?contentType=WHITE_PAPER", "GET", undefined, ownerCookie);
    assert.equal(whitePapersResponse.status, 200);
    const whitePapers = await whitePapersResponse.json() as { articles: { id: string; contentType: string }[] };
    assert.ok(whitePapers.articles.some((item) => item.id === whitePaper.id && item.contentType === "WHITE_PAPER"));
    assert.ok(whitePapers.articles.every((item) => item.id !== researchPaper.id));
    const recommendationsAfterDraft = await request("/api/v1/reader/recommendations", "GET", undefined, readerCookie);
    assert.equal(recommendationsAfterDraft.status, 200);
    const draftFilteredRecommendations = await recommendationsAfterDraft.json() as { articles: { id: string }[] };
    assert.ok(draftFilteredRecommendations.articles.every(({ id }) => id !== whitePaper.id));
    assert.equal((await request(`/api/v1/articles/${whitePaper.id}`, "PATCH", {
      excerpt: "A published research discovery fixture.",
      body: "A research note with documented evidence and context."
    }, ownerCookie)).status, 200);
    assert.equal((await request(`/api/v1/articles/${whitePaper.id}/publish`, "POST", {}, ownerCookie)).status, 200);
    const researchDiscovery = await request(`/api/v1/public/articles?tab=research&author=${owner.username}`, "GET");
    const researchDiscoveryResult = await researchDiscovery.json() as { articles: { id: string }[] };
    assert.ok(researchDiscoveryResult.articles.some(({ id }) => id === whitePaper.id));
    assert.ok(researchDiscoveryResult.articles.every(({ id }) => id !== personalDraft.id));

    assert.equal((await request(`/api/v1/articles/${article.id}/like`, "POST", {}, editorCookie)).status, 201);
    assert.equal((await request(`/api/v1/articles/${article.id}/like`, "POST", {}, editorCookie)).status, 201);
    assert.equal((await database.articleLike.count({ where: { userId: editor.id, articleId: article.id } })), 1);
    assert.equal((await request(`/api/v1/articles/${article.id}/repost`, "POST", {}, editorCookie)).status, 201);
    assert.equal((await request(`/api/v1/articles/${article.id}/repost`, "POST", {}, editorCookie)).status, 201);
    assert.equal((await database.articleRepost.count({ where: { userId: editor.id, articleId: article.id } })), 1);
    const reactions = await request(`/api/v1/reader/reactions?ids=${article.id}`, "GET", undefined, editorCookie);
    const reactionState = await reactions.json() as { likedArticleIds: string[]; repostedArticleIds: string[] };
    assert.deepEqual(reactionState.likedArticleIds, [article.id]);
    assert.deepEqual(reactionState.repostedArticleIds, [article.id]);
    assert.equal((await request(`/api/v1/articles/${article.id}/bookmark`, "POST", {}, editorCookie)).status, 201);
    assert.equal((await request(`/api/v1/articles/${article.id}/bookmark`, "POST", {}, editorCookie)).status, 201);
    const savedBookmarks = await request("/api/v1/reader/bookmarks", "GET", undefined, editorCookie);
    assert.ok((await savedBookmarks.json() as { bookmarks: { id: string }[] }).bookmarks.some(({ id }) => id === article.id));
    assert.equal(await database.articleBookmark.count({ where: { userId: editor.id, articleId: article.id } }), 1);
    await database.article.update({ where: { id: article.id }, data: { visibility: ContentVisibility.PRIVATE } });
    const bookmarksAfterPrivate = await request("/api/v1/reader/bookmarks", "GET", undefined, editorCookie);
    assert.ok(!((await bookmarksAfterPrivate.json() as { bookmarks: { id: string }[] }).bookmarks.some(({ id }) => id === article.id)));
    await database.article.update({ where: { id: article.id }, data: { visibility: ContentVisibility.PUBLIC } });

    const commentResponse = await request(`/api/v1/articles/${article.id}/comments`, "POST", {
      content: "Which public record supports this finding?"
    }, editorCookie);
    assert.equal(commentResponse.status, 201);
    const { comment } = await commentResponse.json() as { comment: { id: string; content: string } };
    assert.equal(comment.content, "Which public record supports this finding?");
    assert.equal((await request(`/api/v1/articles/${article.id}/comments/${comment.id}`, "PATCH", {
      content: "Unauthorized edit."
    }, readerCookie)).status, 403);
    assert.equal((await request(`/api/v1/articles/${article.id}/comments/${comment.id}`, "PATCH", {
      content: "Which primary public record supports this finding?"
    }, editorCookie)).status, 200);
    const replyResponse = await request(`/api/v1/articles/${article.id}/comments`, "POST", {
      content: "The source is linked in the methods section.",
      parentId: comment.id
    }, readerCookie);
    assert.equal(replyResponse.status, 201);
    const { comment: replyComment } = await replyResponse.json() as { comment: { id: string; parentId: string } };
    assert.equal(replyComment.parentId, comment.id);
    assert.equal((await request(`/api/v1/articles/${article.id}/comments/${replyComment.id}`, "DELETE", undefined, ownerCookie)).status, 204);
    assert.equal(await database.articleComment.count({ where: { id: replyComment.id, deletedAt: null } }), 0);

    assert.equal((await request(`/api/v1/authors/${editor.username}/follow`, "POST", {}, readerCookie)).status, 201);
    const repostedFeed = await request("/api/v1/reader/feed", "GET", undefined, readerCookie);
    assert.ok((await repostedFeed.json() as { articles: { id: string }[] }).articles.some((item) => item.id === article.id));

    const conversationResponse = await request("/api/v1/messages/conversations", "POST", {
      username: reader.username
    }, ownerCookie);
    assert.equal(conversationResponse.status, 201);
    const { conversation } = await conversationResponse.json() as { conversation: { id: string } };
    const privateText = "A private research follow-up.";
    const sentMessage = await request(`/api/v1/messages/conversations/${conversation.id}/messages`, "POST", {
      body: privateText
    }, ownerCookie);
    assert.equal(sentMessage.status, 201);
    const sentMessageBody = await sentMessage.json() as { message: { id: string; body: string } };
    assert.equal(sentMessageBody.message.body, privateText);
    const storedMessage = await database.message.findUniqueOrThrow({
      where: { id: sentMessageBody.message.id },
      select: { bodyCipher: true }
    });
    assert.notEqual(storedMessage.bodyCipher, privateText);

    const unreadConversations = await request("/api/v1/messages/conversations", "GET", undefined, readerCookie);
    const unreadResult = await unreadConversations.json() as { conversations: { id: string; unreadCount: number }[] };
    assert.equal(unreadResult.conversations.find(({ id }) => id === conversation.id)?.unreadCount, 1);
    assert.equal((await request(`/api/v1/messages/conversations/${conversation.id}`, "GET", undefined, editorCookie)).status, 404);
    const recipientView = await request(`/api/v1/messages/conversations/${conversation.id}`, "GET", undefined, readerCookie);
    const recipientConversation = await recipientView.json() as { conversation: { messages: { body: string }[] } };
    assert.equal(recipientConversation.conversation.messages[0].body, privateText);

    const readerReply = await request(`/api/v1/messages/conversations/${conversation.id}/messages`, "POST", {
      body: "I will check the source record."
    }, readerCookie);
    assert.equal(readerReply.status, 201);
    const ownerConversations = await request("/api/v1/messages/conversations", "GET", undefined, ownerCookie);
    const ownerConversationList = await ownerConversations.json() as { conversations: { id: string; unreadCount: number }[] };
    assert.equal(ownerConversationList.conversations.find(({ id }) => id === conversation.id)?.unreadCount, 1);
    assert.equal((await request(`/api/v1/messages/conversations/${conversation.id}`, "DELETE", undefined, ownerCookie)).status, 204);
    assert.equal((await request(`/api/v1/messages/conversations/${conversation.id}`, "GET", undefined, ownerCookie)).status, 404);
    assert.equal((await request(`/api/v1/messages/conversations/${conversation.id}`, "GET", undefined, readerCookie)).status, 200);

    const removeLike = await request(`/api/v1/articles/${article.id}/like`, "DELETE", undefined, editorCookie);
    const removeRepost = await request(`/api/v1/articles/${article.id}/repost`, "DELETE", undefined, editorCookie);
    assert.equal(removeLike.status, 204);
    assert.equal(removeRepost.status, 204);
    assert.equal((await request(`/api/v1/articles/${article.id}/bookmark`, "DELETE", undefined, editorCookie)).status, 204);
    assert.equal(await database.articleLike.count({ where: { userId: editor.id, articleId: article.id } }), 0);
    assert.equal(await database.articleRepost.count({ where: { userId: editor.id, articleId: article.id } }), 0);
    const topic = await request("/api/v1/public/topics/open-records", "GET");
    assert.equal(topic.status, 200);
    const publishedTopics = await topic.json() as { topic: { slug: string } };
    assert.equal(publishedTopics.topic.slug, "open-records");

    const addEditor = await request(`/api/v1/publications/${publication.id}/members`, "POST", {
      email: editorEmail,
      role: "EDITOR"
    }, ownerCookie);
    assert.equal(addEditor.status, 201);
    const transfer = await request(`/api/v1/publications/${publication.id}/transfer`, "POST", {
      userId: editor.id
    }, ownerCookie);
    assert.equal(transfer.status, 204);
    const transferred = await database.publication.findUniqueOrThrow({ where: { id: publication.id } });
    assert.equal(transferred.createdById, editor.id);

    const unpublish = await request(`/api/v1/articles/${article.id}/unpublish`, "POST", {}, editorCookie);
    assert.equal(unpublish.status, 200);
    const hiddenFeed = await request(`/api/v1/public/articles?publication=${publication.slug}`, "GET");
    assert.equal((await hiddenFeed.json() as { pagination: { total: number } }).pagination.total, 0);
  } finally {
    if (publicationId) await database.publication.deleteMany({ where: { id: publicationId } });
    if (privatePublicationId) await database.publication.deleteMany({ where: { id: privatePublicationId } });
    if (privateTopicId) await database.topic.deleteMany({ where: { id: privateTopicId } });
    if (ownerId) await database.user.deleteMany({ where: { id: ownerId } });
    if (editorId) await database.user.deleteMany({ where: { id: editorId } });
    if (readerId) await database.user.deleteMany({ where: { id: readerId } });
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await Promise.all([closeQueues(), closeAuthRateLimit(), database.$disconnect()]);
  }
});
