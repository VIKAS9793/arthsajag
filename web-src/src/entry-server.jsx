import React from "react";
import { renderToString } from "react-dom/server";
import { App } from "./App.jsx";

export function renderRoute({ lang = "en", routeKey = "home" } = {}) {
  return renderToString(
    <React.StrictMode>
      <App initialRoute={{ lang, routeKey }} />
    </React.StrictMode>,
  );
}
