//Impoprtaciones:
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setTitle } from '../../../store/titleSlice';
import AccordionGroup from '@mui/joy/AccordionGroup';
import Accordion from '@mui/joy/Accordion';
import AccordionDetails from '@mui/joy/AccordionDetails';
import AccordionSummary from '@mui/joy/AccordionSummary';
import "../consejo/Consejo.css"
import { Fade } from 'react-awesome-reveal';
import {Helmet} from "react-helmet"

//JSX:
const Consejo = () => {

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(setTitle('Consejo de administración'));
  }, [dispatch]);

  return (
    <section className='consejo-container'>
      <Helmet>
        <title>Consejo de Administración</title>
      </Helmet>
      <Fade triggerOnce={true} duration={1000} delay={300} direction='left'>
        <div className='consejo-text-container'>
          <h2 className='consejo-title'>Órgano de Conducción</h2>
          <p className='consejo-text'>El Consejo de Administración de la Cooperativa de Provisión de Electricidad, Servicios Públicos, Vivienda y Vocales Voces de Mar del Plata Limitada está integrado por 12 Consejeros Titulares y 4 Consejeros Suplentes. La Fiscalización Privada se halla a cargo de 1 Síndico Titular y 1 Síndico Suplente.</p>
        </div>
      </Fade>
      <Fade triggerOnce={true} duration={1000} delay={300} direction='right'>
        <div className='consejo-accordion-container'>
          <AccordionGroup variant='soft' size='lg'>
          <Accordion>
            <AccordionSummary><p>CONSEJO DE ADMINISTRACIÓN</p></AccordionSummary>
            <AccordionDetails>
              <ul>
                <li className='consejo-accordion-content'><strong>Presidente:</strong> Ing. Juan Carlos Dentis</li>
                <li className='consejo-accordion-content'><strong>Vicepresidente 1°</strong> Gustavo Casciotti</li>
                <li className='consejo-accordion-content'><strong>Vicepresidente 2°:</strong> Jorge R. Levin</li>
                <li className='consejo-accordion-content'><strong>Secretaria:</strong> Sra. Elsa Miori</li>
                <li className='consejo-accordion-content'><strong>Prosecretario:</strong> Carlos Macri</li>
                <li className='consejo-accordion-content'><strong>Tesorero:</strong> Gabriel B. González</li>
                <li className='consejo-accordion-content'><strong>Protesorero:</strong> Raúl R. Debenedetti</li>
              </ul>
              <AccordionGroup variant='soft' size='lg'>
                <Accordion>
                  <AccordionSummary><strong>Vocales Titulares</strong></AccordionSummary>
                    <AccordionDetails>
                      <ul>
                        <li className='consejo-accordion-content'>Jorge Falcone</li>
                        <li className='consejo-accordion-content'>Aitor Pascual</li>
                        <li className='consejo-accordion-content'>Horacio González</li>
                        <li className='consejo-accordion-content'>Jua José Cuda</li>
                        <li className='consejo-accordion-content'>María J. Frontini</li>
                      </ul>
                    </AccordionDetails>
                </Accordion>
              </AccordionGroup>
              <AccordionGroup variant='soft' size='lg'>
                <Accordion>
                  <AccordionSummary><strong>Vocales Suplentes</strong></AccordionSummary>
                    <AccordionDetails>
                      <ul>
                        <li className='consejo-accordion-content'>Giuliana Berardo</li>
                        <li className='consejo-accordion-content'>Daniel Castillo</li>
                        <li className='consejo-accordion-content'>Francisco Coraza</li>
                        <li className='consejo-accordion-content'>Andrés Salvia</li>
                        <li className='consejo-accordion-content'>Pablo González Diaz</li>
                      </ul>
                    </AccordionDetails>
                </Accordion>
              </AccordionGroup>
            </AccordionDetails>
        </Accordion>
        </AccordionGroup>
        <AccordionGroup variant='soft' size='lg' sx={{marginTop: "5px"}}>
          <Accordion>
            <AccordionSummary>ÓRGANO DE FISCALIZACIÓN</AccordionSummary>
              <AccordionDetails>
                <ul>
                  <li className='consejo-accordion-content'><strong>Síndico Titular:</strong> Paulo G. Ares</li>
                  <li className='consejo-accordion-content'><strong>Síndico Suplente:</strong> Gabriela García</li>
                </ul>
              </AccordionDetails>
          </Accordion>
        </AccordionGroup>
        <AccordionGroup variant='soft' size='lg' sx={{marginTop: "5px"}}>
          <Accordion>
            <AccordionSummary>AUDITORÍA</AccordionSummary>
              <AccordionDetails>
                <p className='consejo-accordion-content'><strong>Auditor Externo:</strong> CPN. Valeria González Harrison</p>
              </AccordionDetails>
          </Accordion>
        </AccordionGroup>
        <AccordionGroup variant='soft' size='lg' sx={{marginTop: "5px"}}>
          <Accordion>
            <AccordionSummary>MESA DIRECTIVA</AccordionSummary>
              <AccordionDetails>
                <ul>
                  <li className='consejo-accordion-content'>La Mesa Directiva la componen el Presidente, el Secretario y el Tesorero</li>
                  <li className='consejo-accordion-content'>El Consejo de Administración se reúne dos veces por mes</li>
                </ul>
              </AccordionDetails>
          </Accordion>
        </AccordionGroup>
        </div>
      </Fade>
    </section>
  );
};

export default Consejo;