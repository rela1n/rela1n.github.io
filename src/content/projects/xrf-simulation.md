---
title: XRF simulation workflow
summary: Scaled a Geant4 X-ray fluorescence simulation across Slurm clusters with precision-driven batching — 3,108 configurations, ~2.35 trillion photons.
---

Satakunta University of Applied Sciences – RoboAI Academy

**Project group:** Min Myat Ngwe, Akshat Gupta, Nuutti Pikkarainen, Atte Lindholm

**Supervisors:** Kimmo Viitala, Toni Aaltonen

## Starting point and problem

The project focused on developing, improving and operating an X-ray fluorescence (XRF) simulation system at RoboAI Academy, Satakunta University of Applied Sciences (SAMK). XRF is an analytical technique used to identify elements in a material by measuring characteristic X-rays emitted when the material is excited by an X-ray source. Simulating this process allows researchers to investigate how different elements, material compositions, experimental geometries and detector configurations affect the measured spectrum.

The existing simulation platform combined a Python-based configuration system, a Streamlit user interface, a C++ simulation developed using Geant4, and Python tools for processing detector results. One of the project's main objectives was to generate a large and diverse dataset of simulated XRF spectra that could later be used to train machine-learning models to predict elemental composition.

However, producing such a dataset presented several challenges. First, XRF simulations are computationally expensive. Each simulation can require hundreds of millions or billions of primary photons to obtain statistically reliable results. Running thousands of configurations on a single computer would require an impractical amount of time.

Second, different simulation configurations produce different amounts of detected radiation. Some configurations generate strong signals, while others produce relatively few detected events. Consequently, running the same number of photons for every configuration does not guarantee the same statistical precision.

Third, distributing simulations across multiple computing nodes introduces additional difficulties, including software compatibility, memory consumption, job management, incomplete outputs and combining results from independent simulation batches.

The project therefore concentrated on improving the simulation software, supporting high-performance computing, establishing reliable data processing and implementing a batch-based workflow controlled by statistical precision.

## Project definition

The project extended the existing platform into a more dependable and efficient simulation workflow. Its objectives were to:

- Connect configuration, compilation, execution and results consistently through the interface.
- Improve distributed execution, monitoring, cancellation and validated result merging.
- Check exposure scaling, detector response and event-based statistical uncertainty.
- Investigate configuration-specific photon requirements and implement adaptive budgeting.
- Benchmark execution settings, develop the Roihu workflow and document operating procedures.

The scope covered software consistency and numerical performance. Experimental calibration of absolute intensities and physical detector response remained outside the completed validation.

## Project team responsibilities and learning objectives

The project was carried out at RoboAI Academy under the supervision of Toni Aaltonen and Kimmo Viitala. The work involved understanding the existing XRF simulation platform, investigating its software components, improving simulation execution and processing results. The project required knowledge of Python programming, C++ development, Geant4, Linux systems, high-performance computing, Slurm job scheduling and scientific data analysis.

An important learning objective was to understand how large computational tasks could be divided into smaller independent jobs and distributed across multiple computing nodes. The team also gained experience in diagnosing simulation crashes, monitoring CPU and memory consumption, handling large scientific datasets and validating statistical results. These activities provided practical experience in managing computational research workflows rather than only developing individual software components.

## Techniques (a theoretical review)

### X-ray fluorescence and geometry

X-ray fluorescence is based on interactions between incident X-ray photons and atoms within a sample. When an incident X-ray photon has sufficient energy, it can remove an electron from an inner atomic shell. The resulting vacancy can be filled by an electron from a higher energy shell, releasing energy in the form of a characteristic X-ray photon.

The emitted X-ray energies depend on the element and can therefore be used for elemental identification. The number of detected photons depends on several factors, including the sample composition, source energy distribution, sample thickness, absorption and detector geometry. In a real XRF measurement, multiple elements can contribute overlapping characteristic peaks. The measured spectrum is also influenced by detector energy resolution, background radiation and counting statistics. A simulation must account for these effects to produce useful training data for elemental composition analysis.

![Conceptual XRF arrangement showing the source, sample and detector.](assets/xrf-geometry.png)

*Figure 1. Source, sample and detector relationships. The drawing illustrates the principle rather than a measured project geometry.*

### Geant4 Monte Carlo simulation

Geant4 is a Monte Carlo particle-transport toolkit that simulates the interactions of particles with matter. In the XRF simulation, primary photons are generated from an X-ray source and transported through the experimental geometry. During transport, photons can undergo interactions such as photoelectric absorption and scattering. Secondary particles and characteristic X-rays may be generated depending on the interaction.

Geant4 follows these particles until they are absorbed, leave the simulated geometry or otherwise reach a termination condition. When radiation reaches the detector, relevant information such as deposited energy, event identification and statistical weight is recorded for further processing. Because Monte Carlo simulations use random sampling, running a limited number of photons introduces statistical uncertainty. Increasing the number of simulated primary photons generally improves statistical precision, although the improvement depends on the signal being measured.

### Python configuration system and user interface

The simulation system used Python to manage the experimental configuration and connect different software components. The Streamlit interface allowed users to define simulation parameters such as sample composition, X-ray source properties, detector placement and geometrical dimensions. A Python package represented these settings as configuration objects. The configuration system was used to organize parameters and validate their consistency before execution.

The configuration was then converted into the input files required by the Geant4 C++ simulator. This separation allowed experiment settings to be managed through Python while the computationally intensive particle transport was performed using Geant4. Improvements to the workflow helped reduce inconsistencies between interface values, generated configuration files and actual simulation execution.

### Randomized simulation configurations

To generate a useful machine-learning dataset, the simulation campaign needed a wide variety of experimental conditions. Instead of simulating only a few fixed materials, the project investigated randomized configurations containing different combinations of elements and concentrations. The configuration generation process covered variations in sample composition, density, geometry, X-ray tube settings, filtering and detector placement.

Different concentrations allowed the dataset to contain major elements, minor elements and trace elements. Geometry variations were also important because the source-to-sample and sample-to-detector arrangements influence how many photons can reach the detector. Before running a simulation, generated parameters were checked for invalid or unsuitable configurations. These checks helped reduce unnecessary computational work on configurations with impossible geometry or severely obstructed photon paths. The resulting configurations formed the inputs for large-scale Geant4 simulation campaigns.

### High-performance computing and Slurm

High-performance computing was essential because the campaign required a large number of computationally expensive simulations. The project used a local computing cluster and CSC Roihu. Both environments used Slurm to allocate computational resources, schedule jobs and monitor their execution. Instead of executing every configuration sequentially, independent simulation tasks could be distributed across available computing nodes.

Each task received its simulation configuration, random seed, allocated resources and output location. The workflow also needed to handle jobs that failed, exceeded memory limits or were interrupted. Separating outputs by simulation configuration and batch made it possible to identify completed work and avoid treating incomplete results as successful simulations. Slurm accounting and log files were used to investigate execution times, memory consumption, resource utilization and failures.

### Independent photon batches and statistical precision

One of the most important parts of the project was the method used to control simulation precision. Rather than determining a photon budget in advance, the production workflow executed simulations in fixed batches of 250 million primary photons. After each batch, the results were accumulated with previously completed batches for the same configuration. The combined results were then used to calculate the relative standard error. The pooled standard error quantifies the statistical uncertainty of the combined mean estimate across independent simulation batches. The relative standard error expresses this uncertainty as a percentage of the pooled mean and is used to evaluate whether the required statistical precision has been achieved.

<math display="block" class="formula" aria-label="Pooled standard error across independent batches">
<mrow><msub><mi>SE</mi><mtext>pooled</mtext></msub><mo>=</mo><msqrt><mfrac><mrow><msub><mi>N</mi><mi>n</mi></msub><mo>(</mo><msub><mi>N</mi><mi>n</mi></msub><mo>−</mo><mn>1</mn><mo>)</mo><msubsup><mi>SE</mi><mi>n</mi><mn>2</mn></msubsup><mo>+</mo><msub><mi>N</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>(</mo><msub><mi>N</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>−</mo><mn>1</mn><mo>)</mo><msubsup><mi>SE</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow><mn>2</mn></msubsup><mo>+</mo><mfrac><mrow><msub><mi>N</mi><mi>n</mi></msub><msub><mi>N</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub></mrow><mi>N</mi></mfrac><msup><mrow><mo>(</mo><msub><mover><mi>x</mi><mo>¯</mo></mover><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>−</mo><msub><mover><mi>x</mi><mo>¯</mo></mover><mi>n</mi></msub><mo>)</mo></mrow><mn>2</mn></msup></mrow><mrow><mi>N</mi><mo>(</mo><mi>N</mi><mo>−</mo><mn>1</mn><mo>)</mo></mrow></mfrac></msqrt></mrow>
</math>

*Calculation for pooled standard error across independent batches.*

**Relative SE (%) = (pooled standard error / pooled mean) × 100**

The target relative standard error was set to 0.4% for the accumulated total-spectrum signal. The workflow operated as follows:

1. Execute an initial batch of 250 million primary photons.
2. Save and validate the completed batch.
3. Combine its results with all previously completed batches for that configuration.
4. Calculate the cumulative relative standard error.
5. If the relative SE is above 0.4%, execute another independent batch.
6. Repeat until the required precision is achieved or the maximum number of photons is reached.

The maximum simulation limit was 3 billion primary photons, equivalent to twelve batches of 250 million photons. This approach allowed configurations producing strong detector signals to finish after fewer batches, while configurations with weaker signals could receive additional simulation effort. Importantly, the method did not predict how many photons a configuration would require. The stopping decision was based on the statistical uncertainty calculated from the results already generated.

The 0.4% target applied to the overall signal used by the stopping calculation. Reaching this target did not guarantee that every individual characteristic peak or low-concentration element had the same precision. The maximum photon limit also prevented exceptionally difficult configurations from consuming unlimited computing resources.

### Combining independent simulation batches

Combining independent simulation batches required careful management of event identifiers. Each Geant4 batch could generate events using identifiers beginning from the same initial value. If multiple batches were combined without adjustment, events from different batches could incorrectly appear to belong to the same primary history.

To prevent this, event identifiers were adjusted when merging results so that independent primary histories remained distinguishable. This was particularly important for calculating statistical uncertainty. If a primary photon generated multiple correlated detector contributions, those contributions needed to remain associated with their original primary history. The calculation also needed to account for simulated primary histories that produced no detector signal. Correct event handling helped ensure that the combined data represented the intended number of independent primary photons. The workflow stored processed outputs in HDF5 files, allowing large datasets to be managed and read efficiently.

### Detector response and noise processing

Geant4 simulates particle interactions and detector energy deposition, but the resulting data does not automatically represent every characteristic of a real measurement system. An additional Python processing stage was developed to transform simulation outputs into spectra with configurable detector effects. The detector-response parameters included measurement current, acquisition time, energy resolution, pile-up characteristics, channel gain and energy offset. Energy broadening was used to represent finite detector resolution, commonly described using full width at half maximum (FWHM).

The noise-processing workflow also allowed multiple detector-response configurations to be generated from one clean simulation. This is useful for machine learning because a single material configuration can produce spectra with different experimental characteristics. The clean and processed results were kept distinguishable so that the relationship between the simulation configuration, detector settings and resulting spectrum could be maintained.

## Project implementation

### Local cluster development

The initial work involved investigating the existing simulation repository and establishing a working execution environment. The system contained several interconnected components, including the Python frontend, configuration package, Geant4 executable and scientific data-processing scripts. Deployment required resolving differences between the software environments on the management node and compute nodes.

Some problems were related to missing libraries, incompatible Python environments and incorrect file paths in Slurm scripts. The team investigated these issues by examining job logs, testing individual components and running smaller simulation jobs. Successful validation required not only completing the Geant4 execution but also confirming that the produced data could be read and processed correctly.

### Parallel simulation execution

The project investigated the use of multiple CPU threads and computing nodes for Geant4 simulation. Parallel execution made it possible to process larger numbers of primary photons in less elapsed time. However, increasing the number of threads did not always produce a proportional improvement in performance.

Factors such as processor architecture, memory bandwidth, scheduling overhead and the complexity of particle interactions affected execution efficiency. The team therefore performed execution tests and monitored resource consumption to identify suitable configurations for the available hardware. The local cluster provided an environment for developing and validating the workflow before running larger campaigns.

### Simulation failures and troubleshooting

Large-scale simulation campaigns exposed problems that were not always visible during short test runs. Some configurations generated unexpectedly long particle tracks or large numbers of simulation steps. Other problems involved memory allocation failures, missing dependencies and application crashes. The team investigated failures through Slurm accounting records, Geant4 logs and debugging output.

For example, memory-related failures required distinguishing between the memory requested from Slurm, the memory actually consumed and failures occurring inside the application. A key lesson was that a successful short test did not necessarily guarantee that a configuration would complete when executed with hundreds of millions of primary photons. The production workflow therefore needed reliable status tracking and the ability to identify unsuccessful simulations without incorrectly including their outputs in the final dataset.

### Deployment on CSC Roihu

After developing and testing the workflow locally, simulation execution was extended to CSC Roihu. Roihu provided additional computing capacity for running large-scale simulation campaigns. Deployment involved preparing the simulation software, configuring the required runtime environment and creating Slurm scripts for distributed execution. The team also investigated performance under different thread allocations.

The production workflow was configured to use independent 250-million-photon batches and to evaluate statistical precision after combining completed batches. This approach supported repeated execution of the same configuration without losing the results already generated. The ability to resume from completed batches was important for maintaining progress when running a large number of configurations on shared HPC resources.

## Final solution

The final workflow connected experiment configuration, Geant4 simulation, distributed execution, statistical evaluation and detector-response processing. The Python configuration package provided structured inputs for Geant4, while the user interface supported experiment configuration and interaction with the simulation system. Slurm enabled simulations to be distributed across multiple computing nodes. For large-scale production, simulations were divided into independent 250-million-photon batches. After each completed batch, the workflow combined the available results and recalculated relative standard error.

When the accumulated relative SE reached 0.4%, the configuration could finish successfully. Otherwise, another batch was executed until the target was reached or the maximum of 3 billion primary photons was exhausted. The workflow preserved independent event information during result merging and produced HDF5 datasets for further analysis. Detector-response processing provided an additional stage for generating spectra with different measurement and detector characteristics. Together, these components established a practical method for producing large amounts of simulated XRF data with a defined statistical precision criterion.

## Summary and conclusion

The RoboAI XRF project focused on improving an existing X-ray fluorescence simulation platform and developing a large-scale data-generation workflow using Python, Geant4, Slurm and HDF5. Simulations were executed in independent batches of 250 million primary photons, with results combined after each batch until the relative standard error reached 0.4% or the maximum of 3 billion photons was reached. The campaign successfully completed 3,108 simulation configurations, representing approximately 2.354 trillion photons, with 2,819 configurations meeting the required precision. Performance comparisons showed that CSC Roihu achieved 4.07 times higher simulation throughput per configured worker thread than the local cluster. The project demonstrated how high-performance computing can efficiently generate large XRF datasets for future machine-learning applications focused on predicting elemental composition.

## References and technical materials

- Geant4 Collaboration. Geant4 User Documentation and Book for Application Developers.
- SchedMD. Slurm Workload Manager Documentation.
- CSC – IT Center for Science. CSC Computing Environment and Roihu User Documentation.
- RoboAI Academy XRF simulation project – Python configuration package, Geant4 implementation and simulation scripts.
- RoboAI Academy XRF project – Simulation output records, HDF5 validation and statistical processing scripts.
