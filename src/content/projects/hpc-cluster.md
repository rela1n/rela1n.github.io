---
title: HPC cluster infrastructure
summary: Built a 20-node, 800-core Slurm cluster from donated CSC Puhti hardware to test XRF simulations at SAMK RoboAI Academy.
featured: true
---

Satakunta University of Applied Sciences – RoboAI Academy

**Project group:** Nuutti Pikkarainen, Atte Lindholm, Min Myat Ngwe and Akshat Gupta

**Supervisors:** Kimmo Viitala, Toni Aaltonen

## Starting point and problem

CSC donated hardware from its Puhti supercomputer, and we were asked to build a cluster from it to test X-ray fluorescence (XRF) simulations. We also had compute time on CSC’s Roihu supercomputer. We wanted to work out the early problems in-house and save that allocation for larger runs. Once our cluster was working, we started running full simulations on it and began testing the same workload on Roihu for comparison.

We used TEMPO, the XRF simulation built by Akshat and Min, to test the cluster. We could send parts of a run to several nodes, monitor the jobs and check the combined result at the end.

## Project definition

Our goal was to build a high-performance computing (HPC) cluster with one management server and 20 compute nodes as a test platform for XRF simulations.

- Set up the servers and a private network for cluster traffic.
- Use Slurm to send jobs to the right nodes and manage CPU and memory requests.
- Give every node access to the same software, inputs and results.
- Run a real workload across the cluster and record failures and resource use.

![Two team members working on open server hardware at a lab bench.](assets/cluster-hardware-bench.jpeg)

*Figure 1. Working on the server hardware during the cluster build.*

## Project team responsibilities and learning objectives

### Nuutti Pikkarainen

Nuutti led the hardware build and did the initial cluster setup. He installed Rocky Linux, configured the network and firewall, and set the hostnames and static IP addresses. He configured Slurm in configless mode and set up cgroups and MUNGE authentication. He created the initial user accounts and set their permissions. He showed Atte how to install the software and apply the configuration on the compute nodes.

Nuutti set up TrueNAS and the shared storage. He also got TEMPO running through Slurm and handled the troubleshooting. He built the dashboard for the management node and added the PDUs to Zabbix using SNMP.

I wanted to understand what makes a supercomputer different from a regular computer and how its nodes work together. I also wanted to build a cluster, work with server hardware, and set up a NAS. My other goals were to balance security with the time we had and explore advanced Slurm features.

### Atte Lindholm

We started by testing the setup in virtual machines before moving to the physical servers. I helped to set up hostnames and static IP addresses. I helped install Rocky Linux and the software on the compute nodes. When some nodes showed less RAM than expected, I helped clean the slots and reseat the memory modules.

We used an existing Zabbix server for monitoring. We installed the agent on the management node first, then added agents to the compute nodes. The server couldn’t reach the compute nodes directly, so we set up a proxy on the management node. I later moved it to a Raspberry Pi 5 so it could keep collecting data when the management node was offline.

Once we had monitoring working, I built dashboards for the NAS, network switch, PDUs, the compute nodes and the cluster as a whole. I also finished the dashboard we use to monitor simulations.

Lastly, I installed Ansible on the management node to manage all the compute nodes. I configured SSH key-based authentication and created an inventory of the nodes, allowing us to run commands and update configurations on multiple nodes simultaneously.

My main learning objectives were to learn about server hardware, understand how clusters work, and become more comfortable using Linux. Of course, these objectives were exceeded, and I learned a lot more than I originally expected. During the project, I basically learned the entire workflow when building an HPC supercomputer cluster and gained understanding of server monitoring and how the whole server environment works.

![Two team members moving a server unit in the equipment room.](assets/moving-a-server.jpeg)

*Figure 2. Moving a server unit during the build.*

## Techniques

### Linux and cluster networking

The cluster ran Rocky Linux 9. A managed switch kept cluster and storage traffic, switch management and lab traffic on separate VLANs.

### Slurm and MUNGE

The Slurm controller queued jobs and allocated CPU and memory. Linux cgroups enforced resource limits and MUNGE authenticated messages with a shared key. With configless Slurm, the nodes fetched their settings from the controller and reported their hardware at registration.

### Shared storage

Nuutti moved shared software and results from the management server to TrueNAS over NFS, keeping the existing paths so nothing else had to change. He updated the mount configuration and made Slurm wait for both mounts at startup. He used an Ansible playbook to roll out and verify the mounts. A third dataset held monitoring data.

### Monitoring and job history

Zabbix agents reported CPU load and available memory. We used SNMP for switch and PDU measurements. SlurmDBD stored job records in MariaDB, including resource usage and exit codes. Atte also set up Zabbix so that whenever a new node is configured correctly, it is automatically added using the hostname specified in the configuration file.

### Ansible

We used Ansible to reboot, run commands and update configurations on multiple compute nodes at once from the management node.

## Actors

CSC donated the Puhti hardware and provided access to Roihu.

## Progress of the project

### 15–24 September 2026

Nuutti tested Slurm and MUNGE in Rocky Linux 9 virtual machines with one controller and two compute nodes. A shared VirtualBox NAT Network let the machines reach each other after separate NAT connections gave them the same IP address. We rebuilt Slurm to include the missing cgroup v2 plugin.

Nuutti set up the management server and assigned hostnames and IP addresses. With no internet access on the compute nodes, he transferred Slurm and MUNGE packages locally. On 22 September, the Rocky Linux installer failed to detect four SAS drives. We traced this to the SATA-only drive adapters plugged into the node motherboards. On reused drives, we identified the disks with `lsblk`, stopped the old RAID array and cleared its signatures with `mdadm` and `wipefs`.

### 28 September–2 October 2026

After tests on one and five nodes, a job finished on eight. We installed the missing Xerces runtime, checked it with `ldd`, sped up controller name lookups, and passed the repository path to Slurm’s spooled script. On 2 October, we tried our largest run yet on ten nodes. The draw exceeded our UPS’s 12 A limit, and the circuit breaker in the older rack feeding the cluster tripped.

### RAM during initial setup

While setting up the first ten nodes, two dropped to about 90 GB of RAM. Several showed around 120–175 GB, and one or two were close to 190 GB. As we set up the first ten nodes, we cleaned the RAM modules and slots, reseated the modules and ran memory tests. The missing capacity came back and the tests passed. We then cleaned every module and slot in the other three chassis and ran memory tests before installing Rocky Linux on the remaining nodes.

### 6–19 October 2026

As we added more nodes, we used a continuity test to find a break in a power-button cable.

On 13 October, Slurm ran a hostname command on all 20 nodes. A test job then ran 1,000 events across the nodes and produced a combined result. During a 50-million-event run that day, one node dropped out when it lost its Ethernet link. Its IP address was still set.

The Zabbix proxy first had trouble opening its SQLite database. We checked the service account and file permissions and found that an SELinux policy was also blocking its connection to the server. We allowed that connection without disabling SELinux.

### 26–27 October 2026

The storage server stopped during startup with memory errors. Nuutti reached BIOS with a minimal set of memory modules, then put the others back. One memory warning persisted. He later installed TrueNAS and verified that the storage worked.

### 27 October 2026

Nuutti switched the runner to a Slurm job array. When a node finished one chunk, it could take the next. Each chunk had its own inputs, random seeds, logs and output files. A run of one billion events completed on 20 nodes. They finished at around the same time, so four chunks per node gave the queue little work to redistribute.

Nuutti benchmarked 500 million events per run with different worker counts and chunk sizes. The fastest setup used 80 workers and one chunk per node at about 5.12 million events per second. The timings included scheduling, computation and merging the results.

| Workers per node | 1 chunk per node | 2 chunks per node | 4 chunks per node |
|------------------|------------------|-------------------|-------------------|
| 70               | 106.66 s         | 111.26 s          | 124.80 s          |
| 80               | **97.66 s**      | 106.21 s          | 114.99 s          |

*Table 1. Total run time on 20 nodes for each configuration.*

### 28–29 October 2026

Nuutti set up TrueNAS with 18 data drives and three SSDs for the OS. The job account could read from the first NFS mounts. Writes failed because its numeric user ID differed from the directory owner’s. Nuutti fixed the mapping and tested a write as that user.

After a one-node pilot, Nuutti used an Ansible playbook to update and check the other 19 nodes’ NFS mounts. On 29 October, a job ran on all 20 nodes, merged 20,000 events and saved the output to the NAS. Nuutti checked the result in the web interface and we rebooted a node to verify both mounts came back.

### 30 October 2026

Nuutti archived Zabbix data on the NAS and enabled Slurm accounting with MariaDB. Slurm refused to start because its saved cluster ID differed from the one in the database. He backed up the controller state, moved the old ID file and checked the settings on all 20 nodes. A test job recorded a completed task on each node. He scheduled hourly backups of the accounting database and selected Slurm settings to the NAS.

### 2–4 November 2026

We built Geant4 on CSC’s Roihu CPU cluster and started a small Slurm job there. It crashed during the first event. We still needed a completed run before we could compare results with SAMK.

### 5–9 November 2026

After a larger test, one node slowed down and its red light came on. The hardware log showed repeated CPU throttling events. Nuutti checked temperatures, reset the management controller, swapped CPUs and boot drives, and moved the nodes between chassis slots. A second node showed the same problem. He tracked the physical boards because the Linux hostnames followed the boot drives.

The red light stayed off in the BIOS and came back in GRUB, before Rocky Linux loaded. Nuutti’s checks on 9 November showed normal CPU and voltage regulator temperatures, which made overheating less likely. Both boards logged new throttling events, although one board’s clock was still wrong. The cause of the apparent PROCHOT signal was still under investigation.

### 7–11 November 2026

Slurm recorded 210,337 completed TEMPO tasks in this period. Zabbix showed 18 nodes reporting regularly. On 10 November, all 80 tasks in one job array completed. Average CPU use fell as the last tasks finished.

On 11 November, ten tasks in another array failed and we cancelled the rest. One job step used about 180.66 GiB and Slurm recorded an out-of-memory failure. Other failures showed C++ memory allocation errors. Akshat and Min traced the likely source to an array that saved particle tracks from the first ten events for visualization. The fix we wanted to test was to turn off track saving for long runs.

![Line chart of mean CPU usage on 18 compute nodes, falling from 63 percent at 11:47 to 8 percent at 11:48 after the last shard finished.](assets/cluster-cpu-use.png)

*Figure 3. Mean CPU use across 18 compute nodes as a Slurm job array finished on 10 November.*

## Solution

We built the cluster with one management server and 20 compute nodes in five four-node chassis. Each node had two 20-core CPUs, giving us 800 physical cores and 1,600 hardware threads in total. Nineteen nodes reported 191,544 MiB of memory to Slurm, and one reported 257,064 MiB.

The management server ran the Slurm controller and the TEMPO web interface. The application split the workload into tasks. The compute nodes loaded Geant4 and wrote their result files to TrueNAS. The management server merged those files at the end of the run.

A separate storage server running TrueNAS held shared software, run results and monitoring data. A managed switch linked the machines, and the management server and all compute nodes accessed TrueNAS directly over NFS on the cluster network.

Zabbix collected measurements from the nodes and equipment. The accounting database kept Slurm job records on the management server, and hourly backups copied them to TrueNAS. We could look up jobs after they had left the live queue.

![Front view of the assembled cluster rack, showing the stacked server chassis and network equipment.](assets/bullcluster-rack.jpeg)

*Figure 4. The supercomputer cluster.*

## Summary

We reached our main goal. All 20 nodes ran parts of the same workload and returned one combined result. Moving shared storage to TrueNAS and adding monitoring made the cluster easier to run and troubleshoot. We learned to check the hardware link, the Linux service and the job separately. By 13 November, Nuutti was still looking for the cause of the throttling, and we needed another long run with track saving disabled.

## References and technical materials

- SchedMD. [Slurm Workload Manager Documentation](https://slurm.schedmd.com/documentation.html). [Job Array Support](https://slurm.schedmd.com/job_array.html), [Configless Slurm](https://slurm.schedmd.com/configless_slurm.html), [Control Group v2](https://slurm.schedmd.com/cgroup_v2.html) and [Accounting and Resource Limits](https://slurm.schedmd.com/accounting.html).
- CSC – IT Center for Science. [Puhti supercomputer](https://data.csc.fi/h/puhti.html) (retired service), [Roihu system documentation](https://docs.csc.fi/computing/systems-roihu/) and [Create Roihu batch jobs](https://docs.csc.fi/computing/running/creating-job-scripts-roihu/).
- Rocky Linux. [Network Configuration](https://docs.rockylinux.org/9/guides/network/basic_network_configuration/) (Rocky Linux 9).
- MUNGE Project. [MUNGE authentication service documentation](https://github.com/dun/munge).
- TrueNAS Documentation Hub. [Adding NFS Shares](https://www.truenas.com/docs/scale/shares/nfs/addingnfsshares/).
- Zabbix. [Distributed monitoring with proxies](https://www.zabbix.com/documentation/7.4/en/manual/distributed_monitoring/proxies) and [SNMP monitoring](https://www.zabbix.com/documentation/7.4/en/manual/config/items/itemtypes/snmp).
- Ansible Community Documentation. [Using Ansible playbooks](https://docs.ansible.com/projects/ansible/latest/playbook_guide/index.html).
