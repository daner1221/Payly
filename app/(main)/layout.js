import Navbar from "../components/Navbar";
import SessionWrapper from "../components/Sessionwrapper";


export default function RootLayout({ children }) {
  return (
    <>

      <SessionWrapper>
        <Navbar />
        {children}
      </SessionWrapper>

    </>
  );
}