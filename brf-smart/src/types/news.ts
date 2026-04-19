export interface NewsPost {
  id: string;
  tenantId: string;
  authorName: string;
  content: string;
  imageUrl: string | null;
  publishedAt: string;
}
