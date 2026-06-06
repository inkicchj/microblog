import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface PostMeta {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags?: string[];
  readingTime?: number;
  draft?: boolean;
  pinned?: boolean;
}

export interface Post extends PostMeta {
  content: string;
}

export interface PaginatedResult {
  posts: PostMeta[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================================
// 抽象存储接口
// ============================================================
export interface PostStore {
  getAllPosts(): Promise<PostMeta[]>;
  getAllPostsAdmin(): Promise<PostMeta[]>;
  getPostsPaginated(page: number, pageSize: number): Promise<PaginatedResult>;
  getPostsByTag(tag: string): Promise<PostMeta[]>;
  getPostBySlug(slug: string): Promise<Post | null>;
  createPost(post: Post): Promise<void>;
  updatePost(slug: string, post: Post): Promise<void>;
  deletePost(slug: string): Promise<void>;
}

// ============================================================
// 文件系统存储实现
// ============================================================
class FileSystemStore implements PostStore {
  private postsDir: string;
  private writeDir: string;

  constructor() {
    this.postsDir = path.join(process.cwd(), 'content');
    // Vercel 上文件系统只读，使用 /tmp 作为写入目录
    this.writeDir =
      process.env.VERCEL
        ? '/tmp/content'
        : path.join(process.cwd(), 'content');
  }

  // 初始化：在 Vercel 上将 content/ 复制到 /tmp/
  async init(): Promise<void> {
    if (process.env.VERCEL && !fs.existsSync(this.writeDir)) {
      fs.mkdirSync(this.writeDir, { recursive: true });
      if (fs.existsSync(this.postsDir)) {
        const files = fs.readdirSync(this.postsDir);
        for (const file of files) {
          if (file.endsWith('.md')) {
            fs.copyFileSync(
              path.join(this.postsDir, file),
              path.join(this.writeDir, file)
            );
          }
        }
      }
    }
  }

  // 读取目录：优先写目录，回退原始目录
  private readDir(): string {
    if (fs.existsSync(this.writeDir)) return this.writeDir;
    return this.postsDir;
  }

  private estimateReadingTime(content: string): number {
    // 去除 markdown 语法后再计算
    const plain = content
      .replace(/^#{1,6} /gm, '')
      .replace(/[>\-*`\[\]()!~|]/g, '')
      .replace(/```[\s\S]*?```/g, '')
      .replace(/!?\[.*?\]\(.*?\)/g, '');
    const chineseChars = (plain.match(/[\u4e00-\u9fa5]/g) || []).length;
    const englishWords = plain
      .replace(/[\u4e00-\u9fa5]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
    // 中文 ~500字/分钟，英文 ~200词/分钟
    const minutes = chineseChars / 500 + englishWords / 200;
    return Math.max(1, Math.ceil(minutes));
  }

  private parseMeta(fileName: string, dir: string): PostMeta {
    const slug = fileName.replace(/\.md$/, '');
    const fileContents = fs.readFileSync(path.join(dir, fileName), 'utf8');
    const { data, content } = matter(fileContents);
    return {
      slug,
      title: data.title || slug,
      date: data.date || '',
      excerpt: data.excerpt || content.slice(0, 150).replace(/\n/g, ' '),
      tags: data.tags || [],
      readingTime: this.estimateReadingTime(content),
      draft: data.draft === true || data.draft === 'true',
      pinned: data.pinned === true || data.pinned === 'true',
    };
  }

  private loadAllMeta(): PostMeta[] {
    const dir = this.readDir();
    if (!fs.existsSync(dir)) return [];
    const fileNames = fs.readdirSync(dir);
    return fileNames
      .filter((f) => f.endsWith('.md'))
      .map((f) => this.parseMeta(f, dir))
      .sort((a, b) => (a.pinned && !b.pinned ? -1 : b.pinned && !a.pinned ? 1 : a.date > b.date ? -1 : 1));
  }

  async getAllPosts(): Promise<PostMeta[]> {
    await this.init();
    return this.loadAllMeta().filter((p) => !p.draft);
  }

  async getAllPostsAdmin(): Promise<PostMeta[]> {
    await this.init();
    return this.loadAllMeta();
  }

  async getPostsByTag(tag: string): Promise<PostMeta[]> {
    const all = await this.getAllPosts();
    return all.filter((p) => p.tags?.some((t) => t.toLowerCase() === tag.toLowerCase()));
  }

  async getPostsPaginated(page: number, pageSize: number): Promise<PaginatedResult> {
    const allPosts = await this.getAllPosts();
    const total = allPosts.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.max(1, Math.min(page, totalPages));
    const start = (safePage - 1) * pageSize;
    const posts = allPosts.slice(start, start + pageSize);
    return { posts, total, page: safePage, pageSize, totalPages };
  }

  async getPostBySlug(slug: string): Promise<Post | null> {
    await this.init();
    const dir = this.readDir();
    const filePath = path.join(dir, `${slug}.md`);
    if (!fs.existsSync(filePath)) return null;

    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContents);
    return {
      slug,
      title: data.title || slug,
      date: data.date || '',
      excerpt: data.excerpt || '',
      tags: data.tags || [],
      content,
      readingTime: this.estimateReadingTime(content),
      draft: data.draft === true || data.draft === 'true',
      pinned: data.pinned === true || data.pinned === 'true',
    };
  }

  async createPost(post: Post): Promise<void> {
    await this.init();
    if (!fs.existsSync(this.writeDir)) {
      fs.mkdirSync(this.writeDir, { recursive: true });
    }
    const frontmatter = matter.stringify(post.content, {
      title: post.title,
      date: post.date,
      excerpt: post.excerpt,
      tags: post.tags || [],
      draft: post.draft || false,
      pinned: post.pinned || false,
    });
    fs.writeFileSync(path.join(this.writeDir, `${post.slug}.md`), frontmatter);
  }

  async updatePost(slug: string, post: Post): Promise<void> {
    await this.createPost({ ...post, slug });
  }

  async deletePost(slug: string): Promise<void> {
    await this.init();
    const filePath = path.join(this.writeDir, `${slug}.md`);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
}

// ============================================================
// 系统设置
// ============================================================
export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutContent: string;
  footerText: string;
  pageSize: number;
  favicon: string;
}

const defaultSettings: SiteSettings = {
  siteName: 'My Blog',
  siteDescription: '思考、记录、分享。',
  heroTitle: "Hi, I'm a blogger.",
  heroSubtitle: '思考、编码、记录。这里是我的一些想法和笔记。',
  aboutContent: `Hi，欢迎来到我的博客。\n\n我是一名开发者，热爱技术、设计和写作。这个博客是我记录思考和分享知识的地方。\n\n在这里你会看到关于前端开发、设计美学、生产效率和个人成长的文章。写作帮助我理清思路，也希望能为你带来一些启发。\n\n如果你有任何想法或建议，欢迎随时交流。`,
  footerText: `© ${new Date().getFullYear()} My Blog. Built with care.`,
  pageSize: 5,
  favicon: '',
};

let settingsCache: SiteSettings | null = null;

export function getSettings(): SiteSettings {
  if (settingsCache) return settingsCache;

  const settingsPath = path.join(process.cwd(), 'data', 'settings.json');
  try {
    if (fs.existsSync(settingsPath)) {
      const raw = fs.readFileSync(settingsPath, 'utf8');
      const parsed = { ...defaultSettings, ...JSON.parse(raw) };
      settingsCache = parsed;
      return parsed;
    }
  } catch { /* use defaults */ }

  const fallback = { ...defaultSettings };
  settingsCache = fallback;
  return fallback;
}

export function saveSettings(settings: Partial<SiteSettings>): SiteSettings {
  const current = getSettings();
  const updated = { ...current, ...settings };
  settingsCache = updated;

  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(path.join(dataDir, 'settings.json'), JSON.stringify(updated, null, 2));

  return updated;
}

export function clearSettingsCache(): void {
  settingsCache = null;
}

// ============================================================
// 点赞系统
// ============================================================
interface LikesData {
  [slug: string]: {
    count: number;
    voters: string[]; // 存储匿名标识（IP哈希），防重复
  };
}

export function getLikes(): LikesData {
  const likesPath = path.join(process.cwd(), 'data', 'likes.json');
  try {
    if (fs.existsSync(likesPath)) {
      return JSON.parse(fs.readFileSync(likesPath, 'utf8'));
    }
  } catch { /* use empty */ }
  return {};
}

export function saveLikes(data: LikesData): void {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  fs.writeFileSync(path.join(dataDir, 'likes.json'), JSON.stringify(data, null, 2));
}

export function getLikeCount(slug: string): number {
  const likes = getLikes();
  return likes[slug]?.count || 0;
}

export function addLike(slug: string, voterId: string): { count: number; alreadyVoted: boolean } {
  const likes = getLikes();
  if (!likes[slug]) {
    likes[slug] = { count: 0, voters: [] };
  }
  if (likes[slug].voters.includes(voterId)) {
    return { count: likes[slug].count, alreadyVoted: true };
  }
  likes[slug].count++;
  likes[slug].voters.push(voterId);
  // 限制 voter 存储数量，防止文件过大
  if (likes[slug].voters.length > 1000) {
    likes[slug].voters = likes[slug].voters.slice(-500);
  }
  saveLikes(likes);
  return { count: likes[slug].count, alreadyVoted: false };
}

// ============================================================
// 阅读量系统
// ============================================================
interface ViewsData {
  [slug: string]: number;
}

export function getViews(): ViewsData {
  const viewsPath = path.join(process.cwd(), 'data', 'views.json');
  try {
    if (fs.existsSync(viewsPath)) {
      return JSON.parse(fs.readFileSync(viewsPath, 'utf8'));
    }
  } catch { /* use empty */ }
  return {};
}

export function incrementView(slug: string): number {
  const views = getViews();
  views[slug] = (views[slug] || 0) + 1;
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, 'views.json'), JSON.stringify(views, null, 2));
  return views[slug];
}

// ============================================================
// 单例
// ============================================================
let store: PostStore;

export function getStore(): PostStore {
  if (!store) {
    store = new FileSystemStore();
  }
  return store;
}
