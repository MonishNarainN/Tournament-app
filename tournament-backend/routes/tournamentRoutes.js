const express = require("express");
const Tournament = require("../models/Tournament");
const { protect, admin } = require("../middleware/auth");
const router = express.Router();

// Create Tournament (admin only)
router.post("/", protect, admin, async (req, res) => {
  try {
    const tournament = new Tournament(req.body);
    await tournament.save();
    res.json(tournament);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get All Tournaments
router.get("/", async (req, res) => {
  try {
    const tournaments = await Tournament.find().populate("participants");
    res.json(tournaments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Tournament by ID
router.get("/:id", async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id).populate("participants");
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' });
    res.json(tournament);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Tournament (admin only)
router.put("/:id", protect, admin, async (req, res) => {
  try {
    const tournament = await Tournament.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true }
    ).populate("participants");
    
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' });
    res.json(tournament);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete Tournament (admin only)
router.delete("/:id", protect, admin, async (req, res) => {
  try {
    const tournament = await Tournament.findByIdAndDelete(req.params.id);
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' });
    res.json({ message: 'Tournament deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Join Tournament (user only)
router.post("/:id/join", protect, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

    // Check if user is already a participant
    if (tournament.participants.includes(req.user._id)) {
      return res.status(400).json({ message: 'Already registered for this tournament' });
    }

    tournament.participants.push(req.user._id);
    await tournament.save();

    const updatedTournament = await Tournament.findById(req.params.id).populate("participants");
    res.json(updatedTournament);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Leave Tournament (user only)
router.post("/:id/leave", protect, async (req, res) => {
  try {
    const tournament = await Tournament.findById(req.params.id);
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

    tournament.participants = tournament.participants.filter(
      participant => participant.toString() !== req.user._id.toString()
    );
    await tournament.save();

    const updatedTournament = await Tournament.findById(req.params.id).populate("participants");
    res.json(updatedTournament);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
