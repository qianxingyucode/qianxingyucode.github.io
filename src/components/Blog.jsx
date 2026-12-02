import { t } from "../siteConfig";
import "../css/Blog.css";

export default function Blog() {
  return <section id="blog" aria-labelledby="blog-heading">
    <h2 className="card-title" id="blog-heading">{t("Blog", "博客")}</h2>
    <article className="blog-entry">
      <time dateTime="2026-12-02">2026.12.02</time>
      <h3><a href="/blog/why-self-improving-agents-get-worse/">Why Self-Improving Agents Get Worse</a></h3>
      <p>{t("How evaluation noise derails agent self-improvement, and how better evaluation design can help. Explore the experiments through interactive charts.", "评估噪声为何让智能体越改越差？通过交互图表，探索更可靠的评估设计与实验结果。")}</p>
    </article>
  </section>;
}
