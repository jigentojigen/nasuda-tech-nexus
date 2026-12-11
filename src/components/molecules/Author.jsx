import Avatar from '../atoms/Avatar.jsx';
import {employeeFor} from '../../data/employees.js';
export default function Author({author,withImage=true}){const e=employeeFor(author);return <div className="author">{withImage&&<Avatar key={author} employee={e}/>}<div><strong>{e.displayName}</strong><span className="muted">{e.department}</span></div></div>;}
