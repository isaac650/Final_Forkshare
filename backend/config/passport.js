const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcryptjs');
const { ObjectId } = require('mongodb');
const { getDB } = require('./db');

passport.use(
  new LocalStrategy(
    { usernameField: 'email', passwordField: 'password' },
    async (email, password, done) => {
      try {
        const db = getDB();
<<<<<<< HEAD
        const user = await db.collection('users').findOne({ email });
=======
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        const user = await db.collection('users').findOne({ email: normalizedEmail });
>>>>>>> feat/ahmed

        if (!user) {
          return done(null, false, { message: 'Incorrect email or password.' });
        }

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
          return done(null, false, { message: 'Incorrect email or password.' });
        }

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  )
);

// Store only the user's id in the session
passport.serializeUser((user, done) => {
  done(null, user._id.toString());
});

// Look the user back up on each request
passport.deserializeUser(async (id, done) => {
  try {
    const db = getDB();
    const user = await db.collection('users').findOne({ _id: new ObjectId(id) });
    done(null, user);
  } catch (err) {
    done(err);
  }
});

module.exports = passport;
