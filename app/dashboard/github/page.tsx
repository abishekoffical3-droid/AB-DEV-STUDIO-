import {redirect} from "next/navigation";import {createClient} from "@/lib/supabase/server";import GitHubDashboard from "./github-dashboard";
export default async function GitHubWorkDashboard(){let db;try{db=await createClient()}catch{redirect("/login?setup=supabase")}const {data:{user}}=await db.auth.getUser();if(!user)redirect("/login");return <GitHubDashboard/>}
