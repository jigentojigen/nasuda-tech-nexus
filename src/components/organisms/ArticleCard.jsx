import {Link} from 'react-router-dom';
import Avatar from '../atoms/Avatar.jsx';
import Rating from '../molecules/Rating.jsx';
import {employeeFor} from '../../data/employees.js';
import {displayDate,excerpt} from '../../lib/model.js';
export default function ArticleCard({article,onChange,onVisit}){const e=employeeFor(article.author);return <article className="article-card"><Link className="card-link" to={`/articles/${encodeURIComponent(article.id)}`} onClick={onVisit} aria-label={`${article.title}の詳細`}><Avatar key={article.author} employee={e}/><div className="card-main"><h2>{article.title}</h2><p className="byline">{e.displayName} <span>{e.department}</span></p><p className="excerpt">{excerpt(article.content)}</p><div className="meta"><span>作成日 {displayDate(article.createdAt)}</span>{article.updatedAt&&<span>更新日 {displayDate(article.updatedAt)}</span>}{article.category&&<span className="tag">{article.category}</span>}</div></div></Link><div className="card-actions"><Rating article={article} onChange={onChange}/></div></article>;}
