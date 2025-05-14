import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
    // AUTH
    route("login", "./routes/front-pages/login.tsx"), 
    route("explore", "./routes/front-pages/explore.tsx"), 
    route("register", "./routes/front-pages/register.tsx"),
    route("profile", "./routes/front-pages/profile.tsx"), 
    route("add", "./routes/front-pages/add.tsx"), 
] satisfies RouteConfig;
