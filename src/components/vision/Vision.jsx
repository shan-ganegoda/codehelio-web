import React from 'react'
import './Vision.css';

import VisionBackground from '../../assets/2Artboard/bg-2.png';
import MissionImg from '../../assets/2Artboard/leadership.png';
import VisionImg from '../../assets/2Artboard/focus.png';

import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';

const Vision = () => {
  return (
    <>
    <section className="Vision__section" id="about"> 
        <img className='vision__background' src={VisionBackground} alt="Background" />
        <div className="vision__head grid">
            <div className="vision__title">
                <p>Best <span className='colored'>Solution</span></p>
                <p>for your company</p>
            </div>

            <div className="vision__description">
                <p>We plan, design, build and support software around your goals, so it is reliable,
                    scales as you grow, and is easy for your team and customers to use.
                </p>
            </div>

        </div>
        <div className="vision__body">
            <div className="vision__cards grid">

                <Card className="card">
                    <CardContent>
                    <img className='icon-image' id='visionicon' src={VisionImg} alt="Vision" />
                    <p className="card__titlev"><i class="uil uil-eye"></i>Vision</p>
                    <p className='card__description'>
                    To be the software partner small and growing businesses trust to turn
                     their ideas and processes into reliable, scalable and easy-to-use
                     products.
                    </p>
                    </CardContent>
                </Card>

                <Card className="card">
                    <img className='icon-image' id='missionicon' src={MissionImg} alt="Mission" />
                    <p className="card__titlem"><i class="uil uil-focus-target"></i>Mission</p>
                    <p className='card__descriptionm'>
                    At CodeHelio, our mission is to help businesses grow with software that
                    solves real problems, ships on schedule, and keeps working long after
                    launch.
                    </p>
                </Card>

            </div>
        </div>
    </section>
    </>
  )
}

export default Vision