import { useParams } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../../firebase";
import { IMG_URL } from "../utils/const/IMG_URL";
import WhyToConnect from "../component/WhyToConnect";
import ConnectToReader from "../component/ConnectToReader";

const BookOverview = () => {
  const { resId } = useParams();
  const [bookDetails, setBookDetails] = useState(null);
  const [status, setStatus] = useState("loading");
  const [toggle, setToggle] = useState("hidden");

  useEffect(() => {
    let isActive = true;

    const fetchBook = async () => {
      setStatus("loading");
      setBookDetails(null);
      setToggle("hidden");

      if (!resId) {
        setStatus("not-found");
        return;
      }

      try {
        const docRef = doc(db, "readers", resId);
        const docSnap = await getDoc(docRef);

        if (!isActive) return;

        if (!docSnap.exists()) {
          setStatus("not-found");
          return;
        }

        setBookDetails(docSnap.data());
        setStatus("success");
      } catch (error) {
        console.error("Failed to load book details:", error);
        if (isActive) setStatus("error");
      }
    };

    fetchBook();

    return () => {
      isActive = false;
    };
  }, [resId]);

  const clickHandler = () => {
    setToggle((current) => (current === "hidden" ? "block" : "hidden"));
  };

  if (status === "loading") {
    return (
      <div className="mx-auto max-w-5xl px-5 py-24" role="status" aria-live="polite">
        Loading book details...
      </div>
    );
  }

  if (status === "not-found") {
    return (
      <div className="mx-auto max-w-5xl px-5 py-24" role="alert">
        This book could not be found.
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="mx-auto max-w-5xl px-5 py-24" role="alert">
        We couldn't load this book. Please try again later.
      </div>
    );
  }

  const {
    Author,
    Discription,
    ImgVal,
    Rating,
    TitleOfBook,
    instaId,
  } = bookDetails;

  return (
    <div>
      <section className="overflow-hidden">
        <div className="mx-auto max-w-5xl px-5 py-24">
          <div className="mx-auto flex flex-wrap items-center lg:w-full">
            <img
              alt={TitleOfBook ? `Cover of ${TitleOfBook}` : "Book cover"}
              className="h-full w-full rounded object-cover lg:h-1/6 lg:w-1/4"
              src={ImgVal ? `${IMG_URL}${ImgVal}?alt=media&token` : ""}
            />
            <div className="mt-6 mx-8 w-full lg:mt-0 lg:w-8/12 lg:pl-10">
              <h1 className="my-4 text-3xl font-semibold text-black">
                {TitleOfBook}
              </h1>
              <div className="my-4 flex items-center border-b-2 pb-2 font-semibold">
                by {Author || "Unknown author"}
              </div>
              <p className="mb-5 border-b-2 pb-5 pt-1 leading-relaxed">
                {Discription || "No description available."}
              </p>
              <div className="flex items-center justify-between">
                <span className="title-font text-xl font-bold text-gray-900">
                  Rate by Reader: {Rating ?? "Not rated"} out of 5
                </span>
                <button
                  type="button"
                  className="rounded-md bg-black px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-black/80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
                  onClick={clickHandler}
                  disabled={!instaId}
                >
                  Connect to Reader
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div className={toggle}>
        {instaId && <ConnectToReader ig={instaId} />}
      </div>
      <WhyToConnect />
    </div>
  );
};

export default BookOverview;
