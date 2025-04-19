import type { Route } from "./+types";
import './index.css';


//dane z backendu pobieramy tu
export async function loader() {
    //query(SELECT ...) itp
    return { message: "Hello, world!" };
}
  
export default function FrontPage({ loaderData }: Route.ComponentProps) {
    //loaderData - dane przekazane z funkcji loader
    return <h1>{loaderData.message}</h1>;
  }
  