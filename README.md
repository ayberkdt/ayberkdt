<p align="center">
  <a href="https://ayberkdemirkanat.vercel.app/"><picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/projects/header-still.svg">
    <img width="100%" src="./assets/astro-readme-header.svg" alt="Ayberk Demirkanat · Astronautical Engineering at Istanbul Technical University · A satellite in orbit above Earth · Portfolio">
  </picture></a>
</p>

<p align="center">
  <strong><a href="https://ayberkdemirkanat.vercel.app/">Portfolio</a></strong> ·
  <a href="https://ayberkdemirkanat.vercel.app/research">Research</a> ·
  <a href="https://www.linkedin.com/in/ayberk-demirkanat-68901722a">LinkedIn</a> ·
  <a href="mailto:ayberkdemirkanat@gmail.com">Email</a>
</p>

I’m in my final year of astronautical engineering. I write software to study spacecraft trajectories, rocket engines and lightweight structures. For my presentations, I turn the models into interactive simulations.

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ayberkdemirkanat.vercel.app/projects/sidera"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="./assets/projects/sidera-still.webp">
        <img width="100%" src="./assets/projects/sidera.webp" alt="Mission tracks over lunar terrain and a family of halo orbits.">
      </picture></a>
      <br>
      <strong><a href="https://ayberkdemirkanat.vercel.app/projects/sidera">Sidera</a></strong>
      <br>
      Orbit estimation and mission replay
    </td>
    <td width="50%" valign="top">
      <a href="https://ayberkdemirkanat.vercel.app/projects/rocket-propulsion-lab"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="./assets/projects/nozzle-still.webp">
        <img width="100%" src="./assets/projects/nozzle.webp" alt="Rocket Propulsion Lab. A nozzle cross section shows the exhaust plume changing with ambient pressure.">
      </picture></a>
      <br>
      <strong><a href="https://github.com/ayberkdt/Rocket-Propulsion-Lab" title="Rocket Propulsion Lab">RPL</a></strong>
      <br>
      Rocket engine and nozzle simulation
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ayberkdemirkanat.vercel.app/projects/toporlogy"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="./assets/projects/cantilever-still.webp">
        <img width="100%" src="./assets/projects/cantilever.webp" alt="A three-dimensional cantilever design from Sunumatik’s topology optimization scene.">
      </picture></a>
      <br>
      <strong><a href="https://github.com/ayberkdt/toporlogy">toporlogy</a></strong>
      <br>
      Finite elements and topology optimization
    </td>
    <td width="50%" valign="top">
      <a href="https://ayberkdemirkanat.vercel.app/projects/sunumatik"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcset="./assets/projects/black-hole-still.webp">
        <img width="100%" src="./assets/projects/black-hole.webp" alt="A ray-traced view of light bending around a Schwarzschild black hole.">
      </picture></a>
      <br>
      <strong><a href="https://ayberkdemirkanat.vercel.app/projects/sunumatik">Sunumatik</a></strong>
      <br>
      Interactive physics simulations in WebGL
    </td>
  </tr>
</table>

## Research and design

**[Replaying Sentinel-1A](https://ayberkdemirkanat.vercel.app/projects/sidera)**<br>
I built Sidera to simulate spacecraft missions around Earth, the Moon and Mars. To test it, I replayed the maneuvers in Sentinel-1A’s flight log and compared the orbit my code predicted with the one the satellite flew. For missions in the design stage, I can feed thrust and mass flow from [Rocket Propulsion Lab](https://ayberkdemirkanat.vercel.app/projects/rocket-propulsion-lab) directly into Sidera.

**[An engine cowling bracket, from 152 kg to 38.5 kg](https://ayberkdemirkanat.vercel.app/projects/topology-optimization)**<br>
For EUROAVIA Ideathon 2026, our team replaced a steel bracket with a titanium design. We could change its shape and material, but every bolt and pin hole had to stay in place. I wrote the [analysis code](https://github.com/ayberkdt/team-beautiful) and checked the stresses against hand calculations and Ansys. Our team placed second.

**[Seven days in lunar orbit](https://github.com/ayberkdt/lunar-gravity-force-trajectory-gap)**<br>
I tried spending more of a fixed computing budget on gravity calculations close to the Moon. The force error fell by nearly a factor of five, but after seven simulated days the position error was larger. I’m now using [Oracle Adaptive](https://github.com/ayberkdt/oracle-adaptive) to study where along an orbit those errors matter most.

**[AIAA SciTech 2027](https://ayberkdemirkanat.vercel.app/research)**<br>
My work on neural gravity models for [Lunaris](https://github.com/ayberkdt/lunaris) was accepted as an extended abstract and selected for the Student Paper Competition.

## Research tools

<table>
  <tr><th width="20%" align="left">Project</th><th width="900" align="left">How I use it</th></tr>
  <tr>
    <td><a href="https://github.com/ayberkdt/Stats-Lab">uncertis</a></td>
    <td>Estimate the risk of bracket failure under varying loads.</td>
  </tr>
  <tr>
    <td><a href="https://github.com/ayberkdt/astrostuff">kozmos</a></td>
    <td>Calibrate telescope images and trace light around black holes.</td>
  </tr>
  <tr>
    <td><a href="https://github.com/ayberkdt/YKN">YKN</a></td>
    <td>Find which results I need to revisit when an assumption changes.</td>
  </tr>
  <tr>
    <td><a href="https://github.com/ayberkdt/Polar-Precursor">Polar Precursor</a></td>
    <td>Test whether polar data improves storm-time density forecasts.</td>
  </tr>
</table>

[All projects and live demos →](./docs/projects.md)

<a href="./docs/profile-stats.md"><img width="100%" src="./assets/stats/overview.svg" alt="GitHub statistics for public repositories, stars, followers and languages. Open the language breakdown and methodology."></a>

<p align="center">
  <a href="https://ayberkdemirkanat.vercel.app/tr">Türkçe</a> ·
  <a href="https://orcid.org/0009-0009-1700-1935">ORCID</a> ·
  <a href="./assets/projects/README.md">Animations</a>
</p>
