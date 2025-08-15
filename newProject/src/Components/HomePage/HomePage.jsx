import React from 'react'
import './HomePage.css';
import Header from '../Common/Header';
import Form from './SubPages/Form';
import Instruction from './SubPages/Instruction';
function HomePage() {
  return (
<div className="homepge">
  <title>One-to-One Video Call — UI Mock</title>
    <Header/> 
    <div className="container">
    {/* Landing / Room management */}
    <section className="landing">
     <Form/>
     <Instruction/>
    </section>
  </div>
</div>


  )
}

export default HomePage

