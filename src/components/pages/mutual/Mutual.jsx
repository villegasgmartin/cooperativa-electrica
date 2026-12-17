//Importaciones:
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { enviarFormularioMutual } from '../../../store/mutualSlice';
import { Button, TextField, Typography } from '@mui/material';
import "../mutual/Mutual.css";
import { Fade } from 'react-awesome-reveal';
import Swal from 'sweetalert2';
import Footer from '../../common/layout/footer/Footer';
import NavBar from '../../common/layout/navBar/NavBar';
import LogoMutual from "../../../assets/images/logos/logo-mutual.png"
import {Helmet} from "react-helmet"

import ContactosBar from "../../common/layout/contactosBar/ContactosBar";
//JSX:
const Mutual = () => {
  const dispatch = useDispatch();
  const { loading, success, error } = useSelector((state) => state.mutual);
  
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    mensaje: '',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // const handleSubmit = (e) => {
  //   e.preventDefault();

  //   Swal.fire({
  //     title: 'Enviando...',
  //     text: 'Tu consulta está siendo enviada.',
  //     showConfirmButton: false,
  //     didOpen: () => {
  //       Swal.showLoading();
  //     }
  //   });

  //   dispatch(enviarFormularioMutual(formData));
  // };

  const handleSubmit = (event) => {
    
    event.preventDefault();
    
    let message = `Hola, mi nombre es ${formData.nombre}\n Mi correo es: ${formData.correo}\n  y quisiera consultar por ${formData.mensaje}`;
    const phoneNumber = "2235941363";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, '_blank');
};

  useEffect(() => {
    if (success) {
      Swal.fire({
        icon: 'success',
        title: '¡Mensaje enviado!',
        text: 'Tu mensaje ha sido enviada con éxito',
        confirmButtonColor: '#12824c',
        customClass: {
          title: 'swal2-title',
          content: 'swal2-content',
          confirmButton: 'swal2-confirm',
          popup: 'swal2-popup-custom'
        }
      });
    }

    setFormData({
      nombre: '',
      correo: '',
      mensaje: ''
    });

    if (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Hubo un problema al enviar la consulta. Por favor, intenta nuevamente.',
        confirmButtonColor: '#12824c',
      });
    }
  }, [success, error]);

  return (
    <>
    <Helmet>
      <title>AMI Mutual</title>
    </Helmet>
    <header className="header-mutual-container">
          <ContactosBar />
          <div className="navbarPages-container">
              <NavBar/>
          </div>
          <Fade  triggerOnce={true} duration={800} delay={300}>
            <div className='ami-logo-container'><img src={LogoMutual} alt="AMI Mutual" width={"100%"} /></div>
          </Fade>
      </header>
      <section className='mutual-main-container'>
        <Fade triggerOnce={true} duration={900} delay={300}>
          {/* <p className='mutual-text'>
          Hace tu consulta sobre los beneficios de AMI
          </p> */}
        </Fade>
        <div className='mutual-container'>
          <Fade triggerOnce={true} duration={800} delay={300}>
            <div className='mutual-image-container'>
              <p className='mutual-text01'>MUTUAL</p>
              <p className='mutual-text02'>para tu<span className='mutual-text03'>familia</span></p>
            </div>
            <form className='mutual-form-container-mutual' onSubmit={handleSubmit}>
              <p className='mutual-form'>Hace tu consulta sobre los beneficios de AMI</p>
              <TextField
                label="Nombre y Apellido"
                variant="outlined"
                fullWidth
                margin="normal"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                sx={{
                  backgroundColor: "white",
                  '& .MuiOutlinedInput-root': {
                    borderRadius: "15px",
                    '&.Mui-focused fieldset': {
                      borderColor: '#3d116d',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#3d116d',
                  },
                }}
              />
              <TextField
                label="Correo Electrónico"
                variant="outlined"
                type="email"
                fullWidth
                margin="normal"
                name="correo"
                value={formData.correo}
                onChange={handleChange}
                required
                sx={{
                  backgroundColor: "white",
                  '& .MuiOutlinedInput-root': {
                    borderRadius: "15px",
                    '&.Mui-focused fieldset': {
                      borderColor: '#3d116d',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#3d116d',
                  },
                }}
              />
              <TextField
                label="Mensaje"
                variant="outlined"
                multiline
                rows={7}
                fullWidth
                margin="normal"
                name="mensaje"
                value={formData.mensaje}
                onChange={handleChange}
                required
                sx={{
                  backgroundColor: "white",
                  '& .MuiOutlinedInput-root': {
                    borderRadius: "15px",
                    '&.Mui-focused fieldset': {
                      borderColor: '#3d116d',
                    },
                  },
                  '& .MuiInputLabel-root.Mui-focused': {
                    color: '#3d116d',
                  },
                }}
              />
              <br />
              <div className='mutual-button'>
                <Button   sx={{
                    width: "100%",
                    height: "70px",
                    fontFamily: "interTight",
                    marginTop: "20px",
                    fontSize: {
                      xs: "13px",   
                      sm: "22px",
                      md: "26px"    
                    },
                    letterSpacing: "1px",
                    borderRadius: "50px",
                    boxShadow: "8px 8px 8px rgba(0, 0, 0, 0.2)",
                    textTransform: "none",
                    color: "white",
                    backgroundColor: "#8048ff",
                  }}
                  variant='contained'
                  size='large'
                >
                  {loading ? 'Enviando...' : 'Consultar'}
                </Button>
              </div>
            </form>
          </Fade>
        </div>
<Fade triggerOnce={true} duration={800} delay={300} direction='up'>
  <div className='mutual-enlace'>

    {/* Caja 1 */}
    {/* <div className='mutual-box'>
      <p className='mutual-enlace-text'>
        LISTADO DE <strong>PROFESIONALES Y COMERCIOS</strong> ADHERIDOS
      </p>

      <a
        href="https://mutualami.org.ar/mutual/beneficios/"
        target='_blank'
        rel="noopener noreferrer"
        className='form-buttonFinal-container'
      >
        <Button
          sx={{
            width: "100%",
            height: "70px",
            fontFamily: "interTight",
            marginTop: "20px",
              fontSize: {
                      xs: "16px",   
                      sm: "22px",
                      md: "26px"    
                    },
            letterSpacing: "1px",
            borderRadius: "50px",
            boxShadow: "8px 8px 8px rgba(0, 0, 0, 0.2)",
            textTransform: "none",
            color: "white",
            backgroundColor: "#8048ff",
          }}
          variant='contained'
          size='large'
        >
          Ver aquí
        </Button>
      </a>
    </div> */}

    {/* Caja 2 */}
    <div className='mutual-box'>
      <p className='mutual-enlace-text'>
        DISFRUTÁ DEL <strong>CLUB DE BENEFICIOS AMI</strong>
      </p>

      <a
        href="https://mutualami.org.ar/beneficios/"
        target='_blank'
        rel="noopener noreferrer"
        className='form-buttonFinal-container'
      >
        <Button
          sx={{
            width: "100%",
            height: "70px",
            fontFamily: "interTight",
            marginTop: "20px",
              fontSize: {
                      xs: "16px",   
                      sm: "22px",
                      md: "26px"    
                    },
            letterSpacing: "1px",
            borderRadius: "50px",
            boxShadow: "8px 8px 8px rgba(0, 0, 0, 0.2)",
            textTransform: "none",
            color: "white",
            background: "linear-gradient(90deg, #ff9800, #ff5722)",
          }}
          variant='contained'
          size='large'
        >
          Club de Beneficios AMI
        </Button>
      </a>
    </div>

  </div>
</Fade>
      </section>
      <Footer/>
    </>
  );
};

export default Mutual;