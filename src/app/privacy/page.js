import Link from 'next/link';
import { pageMetadata, PRIVACY_META_DESCRIPTION } from '../../lib/seo.mjs';

export const metadata = pageMetadata({ title: '隐私政策', description: PRIVACY_META_DESCRIPTION, path: '/privacy' });

export default function PrivacyPage() {
  return (
    <div className="static-page static-page-container privacy-page">
      <h1 className="text-4xl font-black text-ink">隐私政策</h1>
      <div className="prose-lite mt-6 rounded-lg border border-line bg-white p-6 shadow-soft">
        <section>
          <h2>当前收集的信息</h2>
          <p>本站当前不提供用户账号，也不会通过页面表单把你填写的内容上传或存储到本站数据库。联系表单只会在你的本地邮件客户端生成邮件；只有在你确认发送后，我们才会收到邮件地址、正文及你主动提供的附件或链接。</p>
        </section>
        <section>
          <h2>当前不收集的信息</h2>
          <p>本站不会要求你提供账号密码、支付信息、身份证号等敏感信息。请勿通过邮件发送此类内容。</p>
        </section>
        <section>
          <h2>第三方链接</h2>
          <p>本站包含 AI 工具官网、开发者文档等第三方链接。离开本站后，相关网站对信息的处理适用其各自的隐私政策和服务条款。</p>
        </section>
        <section>
          <h2>联系与更新</h2>
          <p>如对隐私说明有疑问，可通过<Link href="/contact">联系页</Link>反馈。站点功能或数据处理方式发生变化时，本页将同步更新。</p>
          <p>更新时间：2026-08-04</p>
        </section>
      </div>
    </div>
  );
}
