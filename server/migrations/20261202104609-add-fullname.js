module.exports = {
  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async up(db, client) {
    // TODO write your migration here.
    // See https://github.com/seppevs/migrate-mongo/#creating-a-new-migration-script
    // Example:
    // const users = await db.collection('users').find({name: {$exists: false}}).toArray();

    // for (const user of users){
    //   if(!user.name){
    //     await db.collection('users').findOneAndUpdate({username:user.username}, {$set: {name: user.username}});
    //   }
    // }
    await db.collection("users").updateMany(
      { fullname: { $exists: false } },
      [
        {
          $set: {
            fullname: "$username"
          }
        }
      ]
    );

  },

  /**
   * @param db {import('mongodb').Db}
   * @param client {import('mongodb').MongoClient}
   * @returns {Promise<void>}
   */
  async down(db, client) {
    // TODO write the statements to rollback your migration (if possible)
    // Example:
    // await db.collection('albums').updateOne({artist: 'The Beatles'}, {$set: {blacklisted: false}});
  }
};
