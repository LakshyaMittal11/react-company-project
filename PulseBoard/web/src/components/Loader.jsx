import { LoaderCircle } from "lucide-react";

function Loader() {
  return (
    <div className="loader-container">

      <LoaderCircle
        size={36}
        className="loader-spinner"
      />

      <p>Loading...</p>

    </div>
  );
}

export default Loader;