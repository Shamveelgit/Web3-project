// This script requires the Ethers.js library to be included in your HTML.
// You can add it with this line:

// --- 1. Configuration and Setup ---

// IMPORTANT: Replace this with the actual address of your deployed contract.
const contractAddress = "0xD7ACd2a9FD159E69Bb102A1ca21C9a3e3A5F771B";

// The Contract ABI (Application Binary Interface). This is a JSON representation
// of your contract's functions. You get this from your compilation output (e.g., in Hardhat,
// it's in the artifacts/contracts/YourContract.sol/YourContract.json file).
const contractABI = [
    {
      "anonymous": false,
      "inputs": [
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "jobId",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "address",
          "name": "client",
          "type": "address"
        },
        {
          "indexed": false,
          "internalType": "uint256",
          "name": "amount",
          "type": "uint256"
        },
        {
          "indexed": false,
          "internalType": "string",
          "name": "description",
          "type": "string"
        }
      ],
      "name": "JobCreated",
      "type": "event"
    },
    // ... (include all other events and functions from your ABI)
    // For brevity, I'm only showing one event. You MUST include the full ABI.
    {
        "inputs": [
            {
                "internalType": "address payable",
                "name": "_freelancer",
                "type": "address"
            },
            {
                "internalType": "string",
                "name": "_description",
                "type": "string"
            }
        ],
        "name": "createJob",
        "outputs": [],
        "stateMutability": "payable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_jobId",
                "type": "uint256"
            }
        ],
        "name": "markJobCompleted",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "_jobId",
                "type": "uint256"
            }
        ],
        "name": "releasePayment",
        "outputs": [],
        "stateMutability": "nonpayable",
        "type": "function"
    },
    {
        "inputs": [
            {
                "internalType": "uint256",
                "name": "",
                "type": "uint256"
            }
        ],
        "name": "jobs",
        "outputs": [
            {
                "internalType": "uint256",
                "name": "id",
                "type": "uint256"
            },
            {
                "internalType": "address payable",
                "name": "client",
                "type": "address"
            },
            {
                "internalType": "address payable",
                "name": "freelancer",
                "type": "address"
            },
            {
                "internalType": "uint256",
                "name": "amount",
                "type": "uint256"
            },
            {
                "internalType": "string",
                "name": "description",
                "type": "string"
            },
            {
                "internalType": "bool",
                "name": "isCompleted",
                "type": "bool"
            },
            {
                "internalType": "bool",
                "name": "isPaid",
                "type": "bool"
            }
        ],
        "stateMutability": "view",
        "type": "function"
    }
];


let provider;
let signer;
let contract;

/**
 * Connects to MetaMask, gets the user's account, and initializes the contract object.
 * This function should be called once when the page loads or when the user clicks a "Connect Wallet" button.
 */

const connectWalletBtn = document.getElementById("connectWallet")
connectWalletBtn.addEventListener("click",async () => {
    let wallet = await connectWallet()
})

async function connectWallet() {
    if (typeof window.ethereum !== 'undefined') {
        try {
            // A Web3Provider wraps a standard Web3 provider, which is
            // what MetaMask injects as window.ethereum into each page
            provider = new ethers.providers.Web3Provider(window.ethereum);

            // MetaMask requires requesting permission to connect users accounts
            await provider.send("eth_requestAccounts", []);

            // The MetaMask plugin also allows signing transactions to
            // send ether and pay to change state, which requires a Signer.
            signer = provider.getSigner();

            // Create a contract instance
            contract = new ethers.Contract(contractAddress, contractABI, signer);

            console.log("Wallet connected successfully!");
            // You can now update your UI to show the connected status
            const userAddress = await signer.getAddress();
            console.log("Connected account:", userAddress);

        } catch (error) {
            console.error("User rejected wallet connection:", error);
            // Optionally update UI to show an error message
        }
    } else {
        console.error("MetaMask is not installed!");
        // Update UI to prompt user to install MetaMask
    }
}


// --- 2. Contract Interaction Functions ---

/**
 * Calls the createJob function on the smart contract.
 * @param {string} freelancerAddress - The Ethereum address of the freelancer.
 * @param {string} description - A description of the job.
 * @param {string} amountInEth - The payment amount as a string (e.g., "0.1").
 */
async function createJob(freelancerAddress, description, amountInEth) {
    if (!contract) {
        alert("Please connect your wallet first.");
        return;
    }

    try {
        // Convert the ETH amount string to Wei (the smallest unit of Ether)
        const amountInWei = ethers.utils.parseEther(amountInEth);

        console.log(`Creating job for ${freelancerAddress} with payment of ${amountInEth} ETH...`);

        // Send the transaction to the contract
        const tx = await contract.createJob(freelancerAddress, description, { value: amountInWei });

        console.log("Transaction sent, waiting for confirmation...", tx.hash);
        // Wait for the transaction to be mined
        await tx.wait();

        console.log("Job created successfully!");
        alert("Job created successfully!");
        // You can now update your UI, perhaps by fetching the new job details

    } catch (error) {
        console.error("Error creating job:", error);
        alert(`Error: ${error.message}`);
    }
}

/**
 * Calls the markJobCompleted function on the smart contract.
 * @param {number} jobId - The ID of the job to mark as completed.
 */
async function markJobCompleted(jobId) {
    if (!contract) {
        alert("Please connect your wallet first.");
        return;
    }

    try {
        console.log(`Marking job ${jobId} as completed...`);
        const tx = await contract.markJobCompleted(jobId);

        console.log("Transaction sent, waiting for confirmation...", tx.hash);
        await tx.wait();

        console.log(`Job ${jobId} marked as completed!`);
        alert("Job status updated to 'Completed'!");
        // Update UI to reflect the change

    } catch (error) {
        console.error(`Error completing job ${jobId}:`, error);
        alert(`Error: ${error.message}`);
    }
}

/**
 * Calls the releasePayment function on the smart contract.
 * @param {number} jobId - The ID of the job for which to release payment.
 */
async function releasePayment(jobId) {
    if (!contract) {
        alert("Please connect your wallet first.");
        return;
    }

    try {
        console.log(`Releasing payment for job ${jobId}...`);
        const tx = await contract.releasePayment(jobId);

        console.log("Transaction sent, waiting for confirmation...", tx.hash);
        await tx.wait();

        console.log(`Payment for job ${jobId} released!`);
        alert("Payment released to the freelancer!");
        // Update UI to show the job is paid

    } catch (error) {
        console.error(`Error releasing payment for job ${jobId}:`, error);
        alert(`Error: ${error.message}`);
    }
}

/**
 * Fetches the details of a specific job from the contract.
 * This is a "read" operation and does not cost any gas.
 * @param {number} jobId - The ID of the job to fetch.
 * @returns {Promise<object|null>} - An object with the job details or null if an error occurs.
 */
async function getJobDetails(jobId) {
    // We can use the provider for read-only calls if the user's wallet isn't connected
    const readOnlyContract = new ethers.Contract(contractAddress, contractABI, provider || ethers.getDefaultProvider());

    try {
        console.log(`Fetching details for job ${jobId}...`);
        const job = await readOnlyContract.jobs(jobId);

        // The contract returns an array-like object, let's format it nicely
        const jobDetails = {
            id: job.id.toString(),
            client: job.client,
            freelancer: job.freelancer,
            amount: ethers.utils.formatEther(job.amount), // Convert Wei back to ETH string
            description: job.description,
            isCompleted: job.isCompleted,
            isPaid: job.isPaid
        };

        console.log("Job Details:", jobDetails);
        return jobDetails;

    } catch (error) {
        console.error(`Error fetching job ${jobId}:`, error);
        return null;
    }
}
