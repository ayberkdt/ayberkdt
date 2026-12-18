<p align="center">
  <a href="https://ayberkdemirkanat.vercel.app/"><picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="./assets/projects/header-still.svg">
    <img width="100%" src="./assets/astro-readme-header.svg" alt="Ayberk Demirkanat · Astronautical Engineering at Istanbul Technical University · Portfolio">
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

<p align="center"><a href="https://ayberkdemirkanat.vercel.app/projects">View all projects →</a></p>

## Research and design

**[Replaying Sentinel-1A](https://ayberkdemirkanat.vercel.app/projects/sidera)**<br>
I built Sidera to simulate spacecraft missions around Earth, the Moon and Mars. To test it, I replayed the maneuvers in Sentinel-1A’s flight log and compared the orbit my code predicted with the one the satellite flew. For missions in the design stage, I can feed thrust and mass flow from [Rocket Propulsion Lab](https://ayberkdemirkanat.vercel.app/projects/rocket-propulsion-lab) directly into Sidera.

**[An engine cowling bracket, from 152 kg to 38.5 kg](https://ayberkdemirkanat.vercel.app/projects/topology-optimization)**<br>
For EUROAVIA Ideathon 2026, our team replaced a steel bracket with a titanium design. We could change its shape and material, but every bolt and pin hole had to stay in place. I wrote the [analysis code](https://github.com/ayberkdt/team-beautiful) and checked the stresses against hand calculations and Ansys. Our team placed second.

**[Seven days in lunar orbit](https://github.com/ayberkdt/lunar-gravity-force-trajectory-gap)**<br>
I tried spending more of a fixed computing budget on gravity calculations close to the Moon. The force error fell by nearly a factor of five, but after seven simulated days the position error was larger. I’m now using [Oracle Adaptive](https://github.com/ayberkdt/oracle-adaptive) to study where along an orbit those errors matter most.

**[AIAA SciTech 2027](https://ayberkdemirkanat.vercel.app/research)**<br>
My work on neural gravity models for [Lunaris](https://github.com/ayberkdt/lunaris) was accepted as an extended abstract and selected for the Student Paper Competition.

## Other software

[**uncertis**](https://github.com/ayberkdt/Stats-Lab) estimates how often a design might fail. In the [bracket example](https://ayberkdemirkanat.vercel.app/projects/uncertis), you can see which combinations of load and material strength push it past its limit.

[**kozmos**](https://github.com/ayberkdt/astrostuff) is my astronomy library. I use it to calibrate telescope images and trace light around black holes. Each function cites the source of its equations.

[**YKN**](https://github.com/ayberkdt/YKN) keeps track of what my research notes depend on. If I revise an assumption, it shows me which results I need to check again.

<details>
<summary>More repositories and live demos</summary>

- **Space weather** · [Polar Precursor](https://github.com/ayberkdt/Polar-Precursor) tests whether polar observations improve thermospheric density forecasts at lower latitudes during storms.
- **Satellites** · [Anomaly detection in telemetry](https://github.com/ayberkdt/Satellite-Anomaly-Knowladge) · [GEO link budgets](https://github.com/ayberkdt/link_budget_analysis) · [Gravity model uncertainty](https://github.com/ayberkdt/vesp-uq) · [Lunaris demo](https://lunaris-showcase.vercel.app/)
- **Computer vision** · [Object detection and tracking with YOLOv8 and CSRT](https://github.com/ayberkdt/YOLOv8-CSRT)
- **Writing and figures** · [Metinoskop](https://github.com/ayberkdt/metinoskop) for Turkish prose · [datawiz](https://datawiz-art.vercel.app/) for scientific figures
- **Web** · [UniRank](https://uni-ranks.vercel.app/) ([code](https://github.com/ayberkdt/UniRank)) · [Paritera](https://paritera.vercel.app/) · [İTÜ UUMK](https://uumk.vercel.app/) ([code](https://github.com/ayberkdt/uumk)) · [Antra Tech](https://antra-tech.vercel.app/) ([code](https://github.com/ayberkdt/antra-tech))

</details>

<details>
<summary>GitHub activity</summary>

<p align="center">
  <a href="https://github.com/ayberkdt?tab=repositories"><img width="400" src="./assets/stats/overview.svg" alt="Public repositories, stars, followers and language counts"></a>
  <a href="./assets/stats/snapshot.json"><img width="400" src="./assets/stats/languages.svg" alt="Share of public source code by language, measured in bytes"></a>
  <br>
  <sub><a href="./docs/profile-stats.md">Method</a> · <a href="https://github.com/ayberkdt/ayberkdt/actions/workflows/update-profile-stats.yml">Update history</a></sub>
</p>

</details>

---

[Türkçe](https://ayberkdemirkanat.vercel.app/tr) · [ORCID](https://orcid.org/0009-0009-1700-1935) · [Repositories](https://github.com/ayberkdt?tab=repositories) · [Animation credits](./assets/projects/README.md)
