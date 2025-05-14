import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/require-auth";
import cookie from "cookie";


export async function loader({ request }: Route.LoaderArgs) {
    const cookieHeader = request.headers.get("Cookie");
    const cookies = cookie.parse(cookieHeader || "");

    if (!cookies.AUTH) {
        return redirect("/login");
    }
}
  
export default function FrontPage({ loaderData }: Route.ComponentProps) {
    return <Outlet />;
}
