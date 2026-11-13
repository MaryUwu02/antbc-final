<template>
  <div>
    <Navbar />
    <main class="scroll-smooth">
      <div id="hero">
        <Hero />
      </div>
      <div id="features">
        <Features />
      </div>
      <div id="plans">
        <Plans />
      </div>
      <div id="faq">
        <Faq />
      </div>
    </main>
    <Footer />
  </div>
</template>

<script setup>
import Navbar from '../components/landing/Navbar.vue';
import Hero from '../components/landing/Hero.vue';
import Features from '../components/landing/Features.vue';
import Faq from '../components/landing/Faq.vue';
import Footer from '../components/landing/Footer.vue';
import Plans from '../components/landing/Plans.vue';
</script>