import React from 'react'
import './Why.css';

import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';

import TitleImg from '../../assets/4Artboard/why.png'
import ManImg from '../../assets/4Artboard/Caution.webp'

import Community from '../../assets/5Artboard/Community.webp'
import DataReport from '../../assets/5Artboard/Data-report.webp'
import Security from '../../assets/5Artboard/Data-security.webp'
import Idea from '../../assets/5Artboard/Idea.webp'
import Technology from '../../assets/6Artboard/technology.png'

const Why = () => {
  return (
    <section className="why__section">
        <div className='why__head'>
           <img className='TitleImg' src={TitleImg} alt="" />
           <img className='ManImg' src={ManImg} alt="" />
        </div>

        <div className="choose__cards">
            <div className='first__row'>

                <div className='card__content'>
                <Card className='box__card'>
                   <CardContent>
                        <img className='boxImg' src={Community} alt="" />
                        <p className="card__title">Long-term Support</p>
                   </CardContent>
                </Card>

                <p className='box__description'>
                    We don't disappear after launch. Every project includes support and
                    updates, and we have kept our own products running and current for years.
                </p>
                </div>

                <div className='card__content'>
                <Card className='box__card'>
                   <CardContent>
                        <img className='boxImg' src={Security} alt="" />
                        <p className="card__title">Security</p>
                   </CardContent>
                </Card>

                <p className='box__description'>
                    Your data and your customers' data are protected with secure hosting, SSL,
                    access controls and backups. Your code and data always belong to you.
                </p>
                </div>

            </div>

            <div className='first__row'>

                <div className='card__content'>
                <p className='box__description'>
                Fixed-scope phases with clear milestones, a weekly demo and a shared
                progress board, so you always know what is done, what is next and what it costs.
                </p>

                <Card className='box__card'>
                   <CardContent>
                        <img className='boxImg' src={DataReport} alt="" />
                        <p className="card__title">Clear Process</p>
                        
                   </CardContent>
                </Card>

                
                </div>

                <div className='card__content'>

                <p className='box__description'>
                Have an idea but not a spec? We start with a short discovery session and a
                clickable prototype, so you can test the idea before committing to a full build.
                </p>

                <Card className='box__card'>
                   <CardContent>
                        <img className='boxImg' src={Idea} alt="" />
                        <p className="card__title">Idea to Product</p>
                   </CardContent>
                </Card>

                
                </div>
                
            </div>
        </div>
    </section>
  )
}

export default Why