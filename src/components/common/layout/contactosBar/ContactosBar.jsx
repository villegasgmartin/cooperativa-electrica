// Barra superior de contacto (direcciones + teléfono), igual a la de la Home.
import "./ContactosBar.css";
import LocationOnTwoToneIcon from '@mui/icons-material/LocationOnTwoTone';
import LocalPhoneTwoToneIcon from '@mui/icons-material/LocalPhoneTwoTone';
import { DIRECCIONES, TELEFONO } from "../../../../utils/contacto";

const ContactosBar = () => (
    <div className="header-contactos-container contactosBar">
        {DIRECCIONES.map((d) => (
            <a key={d.texto} className="contactosBar-item" target="_blank" rel="noopener noreferrer" href={d.maps}>
                <LocationOnTwoToneIcon sx={{ color: "white" }} />
                <h4 className="contactosBar-text">{d.texto}</h4>
            </a>
        ))}
        <a href={`tel:${TELEFONO.tel}`} className="contactosBar-item">
            <LocalPhoneTwoToneIcon sx={{ color: "white" }} />
            <h4 className="contactosBar-text">{TELEFONO.texto}</h4>
        </a>
    </div>
);

export default ContactosBar;
