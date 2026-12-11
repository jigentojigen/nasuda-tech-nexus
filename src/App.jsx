import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { AppProvider } from './contexts/AppContext.jsx';
import Layout from './components/templates/Layout.jsx';
import Home from './pages/Home.jsx';
import NotFound from './pages/NotFound.jsx';

const Article = lazy(() => import('./pages/Article.jsx'));
const Editor = lazy(() => import('./pages/Editor.jsx'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'articles/:id', element: <Article /> },
      { path: 'create', element: <Editor key="create" /> },
      { path: 'edit/:id', element: <Editor key="edit" /> },
      { path: '*', element: <NotFound /> }
    ]
  }
]);

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <Suspense
          fallback={
            <div role="status" className="p-6 text-center">
              読み込み中...
            </div>
          }
        >
          <RouterProvider router={router} />
        </Suspense>
      </AppProvider>
    </AuthProvider>
  );
}