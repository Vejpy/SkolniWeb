export interface Post {
  id: number;
  title: string;
  body: string;
  videoUrl: string | null;
  createdAt: Date;
}
