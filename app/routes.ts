import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
    // AUTH
    route("login", "./routes/front-pages/login.tsx"), 
    route("register", "./routes/front-pages/register.tsx"), 
    
    // MAIN APP
    layout("./routes/management/require-auth.tsx", [
        index("./routes/home.tsx"),
        route("explore", "./routes/front-pages/explore.tsx"),
        route("profile/:username", "./routes/front-pages/profile.tsx"),
        route("search", "./routes/front-pages/search.tsx"),
        route("admin", "./routes/front-pages/admin.tsx"),
    ]),


    route("test", "./routes/front-pages/index.tsx"),

] satisfies RouteConfig;
