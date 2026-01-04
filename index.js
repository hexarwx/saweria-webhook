const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

// Replace with your Firebase Database URL
const FIREBASE_URL = 'https://alexxa-1eef9-default-rtdb.asia-southeast1.firebasedatabase.app/';

// Health check endpoint
app.get('/', (req, res) => {
    res.send('Saweria Webhook Server is running! 🚀');
});

// Saweria Webhook Endpoint
app.post('/saweria-webhook', async (req, res) => {
    try {
        console.log('Received webhook:', req.body);
        
        const donation = req.body;
        
        // Extract donation data
        const donationData = {
            donorName: donation.donor_name || 'Anonymous',
            amount: donation.amount || 0,
            message: donation.message || '',
            timestamp: Date.now(),
            id: donation.id || Date.now().toString()
        };

        console.log('Processing donation:', donationData);

        // Send to Firebase - Latest Donation
        await axios.put(
            `${FIREBASE_URL}/donations/latest.json`,
            donationData
        );

        console.log('Donation saved to Firebase');

        // Update Leaderboard
        await updateLeaderboard(donationData.donorName, donationData.amount);

        console.log('Leaderboard updated');

        res.status(200).send('OK');
    } catch (error) {
        console.error('Error processing webhook:', error.message);
        res.status(500).send('Error: ' + error.message);
    }
});

async function updateLeaderboard(donorName, amount) {
    try {
        // Get current leaderboard
        const response = await axios.get(`${FIREBASE_URL}/leaderboard.json`);
        const leaderboard = response.data || {};

        // Update donor's total
        if (leaderboard[donorName]) {
            leaderboard[donorName] += amount;
        } else {
            leaderboard[donorName] = amount;
        }

        // Save updated leaderboard
        await axios.put(`${FIREBASE_URL}/leaderboard.json`, leaderboard);
        
        console.log('Leaderboard updated for:', donorName, 'Total:', leaderboard[donorName]);
    } catch (error) {
        console.error('Leaderboard update error:', error.message);
    }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`✅ Webhook server running on port ${PORT}`);
});