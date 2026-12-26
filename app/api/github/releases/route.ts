import {NextResponse} from "next/server";
export const revalidate=1800;
export async function GET(){try{
const h={"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28",...(process.env.GITHUB_TOKEN?{Authorization:"Bearer "+process.env.GITHUB_TOKEN}:{})};
const response=await fetch("https://api.github.com/users/abishekoffical3-droid/repos?type=public&per_page=100&sort=updated",{headers:h,next:{revalidate:1800}});
if(!response.ok)throw new Error("GitHub repository list unavailable");const repos=await response.json();
const active=(repos||[]).filter((r:any)=>!r.private&&r.size>0&&!r.archived);
const data=await Promise.all(active.map(async(r:any)=>{try{const res=await fetch("https://api.github.com/repos/"+r.full_name+"/releases?per_page=100",{headers:h,next:{revalidate:1800}});if(!res.ok)return {repository:r.full_name,releases:[],error:"unavailable"};const list=await res.json();return {repository:r.full_name,releases:Array.isArray(list)?list.map((x:any)=>({id:x.id,name:x.name,tag_name:x.tag_name,body:x.body,published_at:x.published_at,html_url:x.html_url,assets:(x.assets||[]).map((a:any)=>({name:a.name,size:a.size,download_count:a.download_count,browser_download_url:a.browser_download_url}))})):[]};}catch{return {repository:r.full_name,releases:[],error:"unavailable"};}}));
return NextResponse.json({data,configured:true,publicRepositories:repos.filter((r:any)=>!r.private).length},{headers:{"Cache-Control":"public, s-maxage=1800, stale-while-revalidate=3600"}});
}catch{return NextResponse.json({data:[],configured:false,error:"GitHub release sync is temporarily unavailable."},{status:502});}}
