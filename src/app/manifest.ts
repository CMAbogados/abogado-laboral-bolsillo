import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Abogado laboralista de bolsillo",
    short_name: "Abogado de bolsillo",
    description: "Cumplimiento y asesoramiento laboral para pymes",
    lang: "es",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f4ee",
    theme_color: "#203447",
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
}
