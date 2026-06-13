const db = require("../../models");
const schedule = require('node-schedule');
const CronJob = require('cron').CronJob;
const socketServer = require('../../socketServer');

const { Recommendations, RecommendationBiomarker, Biomarkers, CustomerRecommendation, BuildProductResult } = db

const addRecommendation = async (req, res) => {
    try {
        const { title, description, implementation, links, tags } = req.body;

        const data = await Recommendations.findAll({
            where: {
                title,
                isDelete: false
            }
        })

        if (data.length > 0) {
            return res.status(400).send({ message: "Recommendation with the same title already exists" })
        }

        const display_picture =
            req.files && req.files["display_picture"]
                ? req.files["display_picture"][0].filename
                : null;

        const recommendation = await Recommendations.create({
            title,
            description,
            implementation,
            title1: links[0]?.title,
            link1: links[0]?.link,
            title2: links[1]?.title,
            link2: links[1]?.link,
            title3: links[2]?.title,
            link3: links[2]?.link,
            title4: links[3]?.title,
            link4: links[3]?.link,
            title5: links[4]?.title,
            link5: links[4]?.link,
            isDelete: false,
            imgPath: display_picture
        });

        const recommendationsbiomarkers = [];
        for (const tag of tags) {
            recommendationsbiomarkers.push({
                recommendationId: recommendation.id,
                biomarkerId: tag.biomarkerId,
                status: tag.status
            });
        }
        await RecommendationBiomarker.bulkCreate(recommendationsbiomarkers);

        return res.status(201).send({ message: 'Recommendation added successfully', data });
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Internal Server Error' });
    }
};

const getRecommendations = async (req, res) => {
    try {
        const recommendations = await Recommendations.findAll({
            include: [{
                model: RecommendationBiomarker,
                as: 'recommendationBiomarkers',
                include: [{
                    model: Biomarkers,
                    as: 'biomarker',
                    attributes: ['name']
                }],
            }],
            where: {
                isDelete: false
            },
            order: [['id', 'DESC']],
        });

        return res.status(200).json({ recommendations });
    } catch (err) {
        console.log(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

const getRecommendationsForTests = async (req, res) => {
    try {
        const recommendations = await Recommendations.findAll({
            attributes: ['id', 'title'],
            where: {
                isDelete: false
            }
        });

        return res.status(200).json({ recommendations });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

const deleteRecommendation = async (req, res) => {
    try {
        const { id } = req.params
        // Retrieve recommendations with associated biomarkers
        const status = await Recommendations.update(
            { isDelete: true },
            { where: { id, isDelete: false } }
        );

        if (status[0] == 0) {
            return res.status(400).send({ message: "Error Occured while deleting recommendation" })
        }

        return res.status(200).send({ success: true, message: "Recommendation Deleted Successfully" });
    } catch (err) {
        console.log(err);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

const deleteCustomerRecommendation = async (req, res) => {
    try {
        const { customerId, recommendationId } = req.params;

        const customerRecommendations = await CustomerRecommendation.findAll({
            where: {
                customerId: customerId,
                recommendationId: recommendationId,
            }
        });


        if (!customerRecommendations || customerRecommendations.length === 0) {
            return res.status(404).json({ error: 'Recommendation not found' });
        }

        // Loop through each instance and update the 'isDeleted' field
        await Promise.all(customerRecommendations.map(async (customerRecommendation) => {
            await customerRecommendation.update({ isDeleted: true });
        }));

        return res.status(200).json({ message: 'Recommendation deleted successfully' });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

const addCustomerRecommendation = async (req, res) => {
    try {
        const action = req.params.action;
        const { customerId, recommendationId } = req.body;
        if (action === "add") {
            const existingRecommendation = await CustomerRecommendation.findOne({
                where: {
                    customerId: customerId,
                    recommendationId: recommendationId,
                    isDeleted: false
                }
            });

            if (existingRecommendation) {
                return res.status(422).json({ success: false, error: 'This recommendation already exists' });
            }

            const existingRecommendationsCount = await CustomerRecommendation.count({
                where: {
                    customerId: customerId,
                    isDeleted: false
                }
            });

            if (existingRecommendationsCount >= 6) {
                return res.status(422).json({ success: false, error: 'You are allowed to add up to 6 recommendations only' });
            }

            const newRecord = await CustomerRecommendation.create({
                customerId: customerId,
                recommendationId: recommendationId,
            });
            return res.status(201).json({ success: true, message: 'Record added successfully', data: newRecord });
        } else if (action === "reminder") {
            const schedularTime = req.body.schedularTime;

            const existingRecommendation = await CustomerRecommendation.findOne({
                where: {
                    customerId: customerId,
                    recommendationId: recommendationId,
                    isDeleted: false
                }
            });

            if (!existingRecommendation) {
                return res.status(404).json({ success: false, error: 'This recommendation Does not exists' });
            }

            await CustomerRecommendation.update({ schedularTime }, {
                where: {
                    customerId: customerId,
                    recommendationId: recommendationId,
                    isDeleted: false
                }
            }
            );

            scheduleTask(schedularTime, customerId, recommendationId);

            return res.status(201).json({ success: true, message: `Reminder scheduled successfully for ${schedularTime}` });
        }
    } catch (error) {
        console.error('Error adding record:', error);
        return res.status(500).json({ success: false, message: 'Failed to add record', error: error.message });
    }
};

const scheduleTask = async (schedularTime, customerId, recommendationId) => {
    const scheduledTime = new Date(schedularTime);
    const recommendation = await Recommendations.findOne({ where: { id: recommendationId } });

    const job = schedule.scheduleJob(scheduledTime, async function () {

        socketServer.emitReminderNotification(customerId, recommendation.title)

        /////////////////past work socket
        console.log(customerId, recommendationId, schedularTime);




    });
};

const editRecommendation = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, implementation, links, tags } = req.body;


        const existingRecommendation = await Recommendations.findOne({ where: { title } });

        if (existingRecommendation && existingRecommendation.id != id) {
            return res.status(400).send({ message: 'Recommendation with the same title already exists' });
        }

        const display_picture =
            req.files && req.files["display_picture"]
                ? req.files["display_picture"][0].filename
                : req.body.display_picture;

        // Find the recommendation to edit
        const recommendation = await Recommendations.findByPk(id);

        if (!recommendation) {
            return res.status(404).send({ message: 'Recommendation not found' });
        }

        // Update recommendation
        await recommendation.update({
            title,
            description,
            implementation,
            title1: links[0]?.title,
            link1: links[0]?.link,
            title2: links[1]?.title,
            link2: links[1]?.link,
            title3: links[2]?.title,
            link3: links[2]?.link,
            title4: links[3]?.title,
            link4: links[3]?.link,
            title5: links[4]?.title,
            link5: links[4]?.link,
            imgPath: display_picture
        });

        // Delete existing recommendation-biomarker associations
        await RecommendationBiomarker.destroy({ where: { recommendationId: id } });

        // Create new recommendation-biomarker associations
        const recommendationsbiomarkers = [];
        for (const tag of tags) {
            recommendationsbiomarkers.push({
                recommendationId: id,
                biomarkerId: tag.biomarkerId,
                status: tag.status
            });
        }
        await RecommendationBiomarker.bulkCreate(recommendationsbiomarkers);

        res.status(200).send({ message: 'Recommendation updated successfully' });
    } catch (err) {
        console.log(err);
        res.status(500).send({ message: 'Internal Server Error' });
    }
};

const getCustomerRecommendations = async (req, res) => {
    try {
        const { customerId } = req.params;

        const allRecommendations = await CustomerRecommendation.findAll({
            where: {
                isDeleted: 0,
                customerId: customerId,
            },
            include: [
                {
                    model: Recommendations,
                    as: 'recommendations',
                    include: [
                        {
                            model: RecommendationBiomarker,
                            as: 'recommendationBiomarkers',
                            include: [
                                {
                                    model: Biomarkers,
                                    as: 'biomarker',
                                    attributes: ['name'],
                                },
                            ],
                        },
                    ],
                },
            ],
            attributes: {
                exclude: ['mainProductTestId', 'buildProductTestId'],
                include: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
            }, // Exclude unwanted attributes
            order: [['id', 'DESC']],
        });

        // Extract the recommendations from the result
        const recommendationList = allRecommendations.map(recommendation => {
            const {
                id,
                customerId,
                recommendationId,
                isDeleted,
                schedularTime,
                monday,
                tuesday,
                wednesday,
                thursday,
                friday,
                saturday,
                sunday,
                createdAt,
                updatedAt,
                recommendations
            } = recommendation;

            // Extract weekdays
            const weekdays = [
                { 'monday': monday },
                { 'tuesday': tuesday },
                { 'wednesday': wednesday },
                { 'thursday': thursday },
                { 'friday': friday },
                { 'saturday': saturday },
                { 'sunday': sunday }
            ];


            return {
                id,
                customerId,
                recommendationId,
                schedularTime,
                weekdays,

                recommendations
            };
        });

        return res.status(200).send({ recommendations: recommendationList });
    } catch (err) {
        console.log(err);
        res.status(500).send({ error: 'Internal Server Error' });
    }
};

const getBiomarkersByCustomer = async (req, res) => {
    const { customerId } = req.params;
    try {
        // Fetch biomarker results with names, IDs, and statuses
        const biomarkerResults = await BuildProductResult.findAll({
            where: {
                customerId: customerId
            },
            attributes: ['BiomarkerID', 'status'], // Select biomarker ID and status
            include: [
                {
                    model: Biomarkers,
                    as: 'biomarker',
                    attributes: ['id', 'name'] // Include biomarker name
                }
            ]
        });

        // Extract necessary data
        const biomarkerData = biomarkerResults.map(result => ({
            id: result.biomarker.id,
            name: result.biomarker.name,
            status: result.status
        }));

        return res.status(200).send({
            biomarkers: biomarkerData
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

const otherJob = new CronJob('59 59 11 * * 7', async function () {
    // sec min hr date month day-of-week 
    try {
        await CustomerRecommendation.update({
            monday: false,
            tuesday: false,
            wednesday: false,
            thursday: false,
            friday: false,
            saturday: false,
            sunday: false
        }, {
            where: {},
            returning: true
        });

        console.log('All day statuses reset successfully.');
    } catch (error) {
        console.error('Error resetting day statuses:', error);
    }
}, null, true, 'Asia/Karachi');

otherJob.start();

const createCheckIn = async (req, res) => {
    try {
        const { customerId, recommendationId, currentDay } = req.body;

        const validDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

        if (!validDays.includes(currentDay)) {
            return res.status(400).json({ error: 'Invalid currentDay. It should be one of Monday to Sunday' });
        }

        const recommendation = await CustomerRecommendation.findOne({
            where: {
                customerId: customerId,
                recommendationId: recommendationId,
                isDeleted: 0
            }
        });

        if (recommendation && currentDay) {

            // Set the current day to true
            recommendation[currentDay] = true;

            await recommendation.save();

            return res.status(200).json({ message: 'Recommendation schedule updated successfully' });
        } else {
            return res.status(404).json({ error: 'Recommendation not found' });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
};

// const getCustomerRecommendations = async (req, res) => {
//     try {
//         const { customerId } = req.params;

//         // Retrieve recommendations with associated biomarkers
//         const recommendations = await CustomerRecommendation.findAll({
//             include: [{
//                 model: RecommendationBiomarker,
//                 as: 'recommendationBiomarkers', // Alias for the association
//                 include: [{
//                     model: Biomarkers,
//                     as: 'biomarker', // Alias for the association
//                     attributes: ['name'] // Only include the 'name' attribute of biomarker
//                 }],
//             }],
//             where: {
//                 isDelete: false,
//                 customerId: customerId,
//             },
//             order: [['id', 'DESC']],
//         });

//         return res.status(200).json({ recommendations });
//     } catch (err) {
//         console.log(err);
//         res.status(500).json({ error: 'Internal Server Error' });
//     }
// };

module.exports = {
    addRecommendation,
    getRecommendations,
    getRecommendationsForTests,
    deleteRecommendation,
    editRecommendation,
    getCustomerRecommendations,
    deleteCustomerRecommendation,
    addCustomerRecommendation,
    getBiomarkersByCustomer,
    createCheckIn
};
