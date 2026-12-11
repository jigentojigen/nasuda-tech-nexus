import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
export default function Markdown({content}){return <div className="markdown"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{a:({node,...props})=><a {...props} rel="noopener noreferrer"/>,img:({alt})=><span>［画像: {alt||'画像'}］</span>,table:({node,...props})=><div className="table-scroll"><table {...props}/></div>}}>{content||''}</ReactMarkdown></div>;}
