import "@fontsource/chakra-petch/latin-500.css";
import "@fontsource/chakra-petch/latin-600.css";
import "@fontsource/chakra-petch/latin-700.css";
import { startRouter } from "./router";
import { language } from "./text";

document.documentElement.lang = language;
startRouter(document.getElementById("app")!);
