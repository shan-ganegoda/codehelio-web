import React from 'react'
import './Home.css';
import Shape from './Shape'
import Background from '../../assets/1Artboard/Backgroundwithgrdiant.webp';
import HomeImg from '../../assets/1Artboard/Layer 2.png';
import Overlay from '../../assets/1Artboard/Layer 3.png';

const Home = () => {
  return (
    <section className="home__container" id='home'>
      <img className='home__background' src={Background} alt="Background" />
      <div className="home__content grid">
        <div className="home__image">
          <img className='home__img' src={HomeImg} alt="" />
          <img className='img__overlay' src={Overlay} alt="" />
        </div>
        <div className="home__desc">
          <div className='desc__content'>
          <h1 className='visually-hidden'>CodeHelio: custom web apps, mobile apps and business systems</h1>
          <p className='line1'>Turn Complex Rules</p>
          <span className='line2'>Into</span><span className='line22'>Simple</span> 
          <p className='line3'>Software Your Team</p>
          <p className='line4'>Actually Uses</p>
          <p className='description'>CodeHelio is a Sri Lankan software team that builds web apps, mobile apps
          and business systems (ERP, billing, booking) for small and growing businesses. We work in
          fixed-scope phases, show you progress every week, and keep supporting what we ship. Our BIT GPA
          Calculator has been live and kept up to date since 2023.</p>
           <div className="buttons">
              <a className='btn__start' href='#contact'>Get a free quote</a>
              <a className='btn__secondary' href='#projects'>See our work</a>
              <Shape className='shape' color="#2a94f4"/>     
              <Shape className='shape' color="#007bc6"/>     
              <Shape className='shape' color="#ffb750"/>
              <Shape className='shape' color="#3f3f3f"/>               
            </div>
            </div>
        </div>
      </div>
    </section>
  )
}

export default Home