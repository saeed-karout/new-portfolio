import React from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

export const render = () => renderToString(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)

export * from './data/profile'
export { featuredProjects, projects } from './data/projects'
