import { useRoutes } from "react-router-dom";
import { routes } from "./routes";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const element = useRoutes(routes);

  return (
    <>
      {element}
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        theme="colored"
        style={{ zIndex: 99999 }}
      />
    </>
  );
}

export default App;
