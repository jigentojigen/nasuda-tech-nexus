const employees = [
  {author:'JIGEN',displayName:'JIGEN',department:'経営部門',image:'jigen.webp',face:'👑'},
  {author:'Front Engineer',displayName:'GPTびびこさん',department:'経営企画室',image:'bibiko.webp',face:'🤖'},
  {author:'Tech Taro',displayName:'ぶりちびさん（Tech Taro）',department:'AI開発室',image:'burichibi.webp',face:'🤖'},
  {author:'茄子田兄',displayName:'茄子田兄',department:'品質保証部',image:'nasuda-ani.webp',face:'🍆'},
  {author:'茄子田弟',displayName:'茄子田弟',department:'生産管理課',image:'nasuda-otouto.webp',face:'🍆'},
  {author:'桂さん',displayName:'桂さん',department:'広報・映像',image:null,face:'彡ロДロミ'},
];
export const employeeFor = author => employees.find(e=>e.author===author) ?? {author,displayName:typeof author==='string'&&author.trim()?author:'不明な投稿者',department:'所属不明',image:null,face:'？'};
export const categories = ['プログラミング','業務効率化・自動化','データ管理・分析','システム運用・保守','品質管理・テスト','AI活用','その他'];
export default employees;
