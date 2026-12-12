import React from 'react'
import './Services.css';
import Rounds from './Rounds';

import WEB from '../../assets/3Artboard/1.png';
import Android from '../../assets/3Artboard/3.png';
import Designing from '../../assets/3Artboard/webdesign.png'; 

const Services = () => {
  return (
    <section className="vision__section" id='services'>
        <div className="section__title">
            <p className='firstL'><span>Explore</span> What</p>
            <p className='secondL'>We Offer</p>
        </div>
        <div className="roundsbar">
            <Rounds color="#2a94f4"/>
            <Rounds color="#007bc6"/>
            <Rounds color="#2a94f4"/>
        </div>
        <div className="bodycards">

            <div className="web__developmet grid">

            <div className="tab__left">
                <img className='WEB' src={WEB} alt="Web development" />
            </div>

                <div className="tab__right">

                <div className="tab__title">
                    <span className='first'>Web</span>
                    <span className='second'>Development</span>
                </div>
                <div className="tab__line"></div>
                <div className="tab__description">
                 Custom web applications and business systems such as ERP, billing, booking
                 and internal dashboards, built with React, Angular, Spring Boot, .NET or
                 Laravel to fit your team and budget.
                </div>

            </div>
            

            </div>

            <div className="web__design grid">            

                <div className="tab__leftwd">

                <div className="tab__title">
                    <span className='firstwd'>Web</span>
                    <span className='secondwd'>Design</span>
                </div>
                <div className="tab__line"></div>
                <div className="tab__description">
                Fast, mobile-friendly websites and UI/UX design that explain what you do
                clearly and turn visitors into enquiries, with SEO basics set up from day one.
                    </div>

            </div>

            <div className="tab__rightwd">
                <img className='Designing' src={Designing} alt="Web design" />
            </div>
            

            </div>

            <div className="android__development grid">            

            <div className="tab__left">
                <img className='android' src={Android} alt="Mobile app development" />
            </div>
            
            <div className="tab__rightad">

                <div className="tab__title">
                    <span className='firstad'>Mobile App</span>
                    <span className='secondad'>Development</span>
                </div>
                <div className="tab__line"></div>
                <div className="tab__description">
                User-friendly mobile apps for Android and iOS, from first prototype to store
                release, with ongoing updates and support after launch.
                    </div>

            </div>

            </div>

        </div>
    </section>
  )
}

export default Services