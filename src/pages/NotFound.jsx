import {Link} from 'react-router-dom';
export default function NotFound(){return <section className="status"><h1>ページが見つかりません</h1><p>URLを確認してください。</p><Link className="button" to="/">記事一覧へ戻る</Link></section>;}
