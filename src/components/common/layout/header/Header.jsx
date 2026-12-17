// Importaciones:
import "../header/Header.css";
import { Fade } from "react-awesome-reveal";
import { useEffect, useState } from "react";
import NavBar from "../navBar/NavBar";


import ContactosBar from "../contactosBar/ContactosBar";
// Componente Header:
const Header = ({ title}) => {
    const [content, setContent] = useState({ title});
    const [isVisible, setIsVisible] = useState(true);
    const [fadeKey, setFadeKey] = useState(0);

    useEffect(() => {
        setIsVisible(false);
        const timer = setTimeout(() => {
            setContent({ title});
            setIsVisible(true);
            setFadeKey((prevKey) => prevKey + 1);
        }, 100);

        return () => clearTimeout(timer);
    }, [title]);

    return (
        <header className="header-main-container">
            <ContactosBar />
            <div className="navbarPages-container">
                <NavBar/>
            </div>
            <Fade key={fadeKey} duration={800} triggerOnce={true}>
                <h1 className="header-title">{content.title}</h1>
            </Fade>
        </header>
    );
}

export default Header;
