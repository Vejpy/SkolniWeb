import { Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/form/ConfirmButton";
import { deletePost } from "@/lib/actions/posts";
import { resolveLink } from "@/lib/google/drive";
import type { Post } from "@/types/post";
import styles from "./PostCard.module.css";

const dateFmt = new Intl.DateTimeFormat("cs-CZ", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Prague" });

/** Zápis v deníku třídy. Volitelně s videem z YouTube / Google Disku (vlog). */
export function PostCard({ post, editable }: { post: Post; editable?: boolean }) {
  const video = post.videoUrl ? resolveLink(post.videoUrl) : null;
  return (
    <article className={styles.post}>
      <p className={styles.date}>{dateFmt.format(post.createdAt)}</p>
      <h3 className={styles.title}>{post.title}</h3>
      <div className={styles.body}>
        {post.body.split(/\n{2,}/).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {video?.embedUrl && <iframe className={styles.video} src={video.embedUrl} title={post.title} loading="lazy" allowFullScreen />}
      {editable && (
        <div className={styles.actions}>
          <ConfirmButton action={deletePost.bind(null, post.id)} confirm="Smazat zápis z deníku?" icon={<Trash2 aria-hidden />}>
            Smazat
          </ConfirmButton>
        </div>
      )}
    </article>
  );
}
