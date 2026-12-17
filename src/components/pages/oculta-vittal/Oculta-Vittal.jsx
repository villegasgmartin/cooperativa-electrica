
import "../oculta-vittal/Oculta-Vittal.css";
import { Fade } from 'react-awesome-reveal';
import { Link } from 'react-router-dom';
import { Button } from '@mui/material';
import Footer from '../../common/layout/footer/Footer';
import NavBar from '../../common/layout/navBar/NavBar';
import {Helmet} from "react-helmet"
import ContactosBar from "../../common/layout/contactosBar/ContactosBar";
// import BotonWhatsapp from '../../common/BotonWhatsapp/BotonWhatsapp';


//JSX:
const OcultaVittal = () => {
  



  return (
    <>
    <Helmet>
      <title>Promocion Vittal</title>
      <meta name="robots" content="noindex"/>
      <meta name="googlebot" content="noindex"/>

    </Helmet>
    <header className="header-container">
          <ContactosBar />
          
      </header>
          <div className="descuento-container">
      <div className="descuento-texto">
        <img className="vittal-img" src="/assets/FOLLETO_VITTAL_page-0001_u8alb8.jpg" alt="" />
      </div>

      <div className="descuento-botones">
        <a href="/vittal" className="boton-oferta">
          <div className="boton-mb">Consulta Ahora</div>
         
        </a>
      </div>
    </div>
      <Footer/>
    </>
  );
};

export default OcultaVittal;