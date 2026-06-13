const db = require("../../models");
const puppeteer = require("puppeteer");
const fs = require('fs').promises;
const Sequelize = require("sequelize");
const { Op } = require('sequelize');
const sequelize = require("sequelize")
const { calculateAge } = require('../Helpers/calculateAge');

const Users = db.User;
const MainProductResult = db.MainProductResult;
const MainProductTest = db.MainProductTest;
const BuildProductResult = db.BuildProductResult;
const BuildProductTest = db.BuildProductTest;
const Practitioner = db.Practitioner;
const MainProduct = db.MainProducts;
const BuildProduct = db.BuildProducts;
const TestPanel = db.TestPanel
const Biomarkers = db.Biomarkers
const Units = db.Units
const MainProductOrders = db.MainProductOrders
const BuildProductOrders = db.BuildProductOrders
const Customer = db.Customer;
const activity = db.orderLogs;
const Biomarker = db.Biomarkers;
const Notification = db.Notification;
const Recommendations = db.Recommendations
const CustomerRecommendation = db.CustomerRecommendation

const addResult = async (req, res) => {
  const t = await db.sequelize.transaction();
  try {
    const {
      orderID,
      customerID,
      practitionerID,
      productID,
      collectionDate,
      summary,
      results,
      abnormal,
      desirable,
      productName,
      atRisk,
      recommendations
    } = req.body;

    let orderId = orderID;

    // Validate input data
    if (!orderId || !customerID || !productID || !collectionDate || !summary || !results || !Array.isArray(results) || (abnormal !== 0 && !abnormal) || (desirable !== 0 && !desirable)) {
      await t.rollback();
      return res.status(400).json({ error: "Invalid input data" });
    }

    // Determine the product type (MainProduct or BuildProduct)
    const isMainProduct = productID < 5000000;
    if (!recommendations.includes(62)) {
      recommendations.push(62);
    }
    // Create ProductTest entry
    const productTestModel = isMainProduct ? MainProductTest : BuildProductTest;
    const productTest = await productTestModel.create({
      orderId: orderId,
      customerId: customerID,
      practitionerId: practitionerID,
      [isMainProduct ? 'mainProductId' : 'buildProductId']: productID,
      CollectionDate: collectionDate,
      Summary: summary,
      Abnormal: abnormal,
      Desirable: desirable,
      AtRisk: atRisk,
      TestRecommendation: JSON.stringify(recommendations)
    }, { transaction: t });

    // Create ProductResult entries for each result
    for (const result of results) {
      const { testPanelID, biomarkerID, result: biomarkerResult, finalResultPercentage: resultPerc, optMinPercenatge: optimalMinPerc, optMaxPercentage: optimalMaxPerc, biomarkerName, status } = result;

      // Validate result data
      if (!biomarkerID || biomarkerResult === undefined || (isMainProduct && !testPanelID)) {
        await t.rollback();
        return res.status(400).json({ error: "Invalid result data" });
      }

      // Determine the result model (MainProductResult or BuildProductResult)
      const productResultModel = isMainProduct ? MainProductResult : BuildProductResult;

      const resultData = {
        [isMainProduct ? 'MainProductTestID' : 'BuildProductTestID']: productTest.id,
        OrderID: orderId,
        ProductID: productID,
        TestPanelID: isMainProduct ? testPanelID : null,
        BiomarkerID: biomarkerID,
        Result: biomarkerResult,
        optimalMaxPerc,
        optimalMinPerc,
        resultPerc,
        biomarkerName,
        customerId: customerID,
        status
      };

      await productResultModel.create(resultData, { transaction: t });
    }

    // Add recommendation ID 62 to recommendations array if not already present


    // Check if the recommendation already exists for the customer
    for (const recommendationId of recommendations) {
      if (recommendationId !== 62) {
        const existingRecommendation = await CustomerRecommendation.findOne({
          where: {
            customerId: customerID,
            recommendationId: recommendationId,
            isDeleted: false
          }
        });
        if (existingRecommendation) {
          return res.status(422).json({ success: false, error: 'This recommendation already exists' });
        }
      }
    }

    // Get the count of existing recommendations for the customer
    const existingRecommendationsCount = await CustomerRecommendation.count({
      where: {
        customerId: customerID,
        isDeleted: false
      }
    });

    if (existingRecommendationsCount >= 5) {
      let recommendationsLimit = recommendations.length;
      const oldestRecommendations = await CustomerRecommendation.findAll({
        where: {
          customerId: customerID,
          isDeleted: false
        },
        order: [['createdAt', 'ASC']],
        limit: recommendationsLimit
      });

      await Promise.all(oldestRecommendations.map(async (recommendation) => {
        await recommendation.update({ isDeleted: true }, { transaction: t });
      }));
    }

    for (const recommendationId of recommendations) {
      try {
        const recommendation = await Recommendations.findByPk(recommendationId);
        if (recommendation) {
          const productIdField = isMainProduct ? 'mainProductTestId' : 'buildProductTestId';
          await CustomerRecommendation.create({
            customerId: customerID,
            recommendationId: recommendationId,
            [productIdField]: productTest.id,
            isDeleted: false
          }, { transaction: t });
        }
      } catch (err) {
        console.error(`Error adding recommendation with ID ${recommendationId}:`, err);
      }
    }


    if (isMainProduct) {
      await MainProductOrders.update({ status: 'DELIVERED' }, { where: { orderId: orderID, mainProductId: productID } });
    } else {
      await BuildProductOrders.update({ status: 'DELIVERED' }, { where: { orderId: orderID, buildProductId: productID } });
    }

    await activity.create({
      activity: `${productName} has been Delivered`,
      orderId: orderID
    });

    const email = await Customer.findOne({ where: { id: customerID }, attributes: ['email'] });
    await Notification.create({ activity: `We're pleased to inform you that your ${productName} results have been successfully uploaded and are now available for review.`, practitionerEmail: email?.email });

    await t.commit();
    return res.status(200).json({ message: "Results added successfully" });
  } catch (error) {
    console.error(error);
    await t.rollback();
    return res.status(500).json({ error: "Internal Server Error", error });
  }
};

//working
const getResultsByCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;

    // Validate input data
    if (!customerId) {
      return res.status(400).json({ error: "Invalid input data" });
    }

    // Error in this
    // Retrieve MainProductTests for the customer
    const mainProductTests = await MainProductTest.findAll({
      where: { customerId },
      attributes: ['orderId', 'CollectionDate', 'Summary', 'mainProductId', 'id', 'desirable', 'abnormal', 'createdAt'],
      include: [
        {
          model: Users,
          as: 'practitioner',
          attributes: ['firstName', 'lastName'],
        },
        {
          model: MainProduct,
          as: 'mainProduct',
          attributes: ['name']
        }
      ]
    });

    // Retrieve BuildProductTests for the customer
    const buildProductTests = await BuildProductTest.findAll({
      where: { customerId },
      attributes: ['orderId', 'CollectionDate', 'Summary', 'id', 'buildProductId', 'abnormal', 'desirable', 'createdAt'],
      include: [
        {
          model: Users,
          as: 'practitioner',
          attributes: ['firstName', 'lastName'],
        },
        {
          model: BuildProduct,
          as: 'buildProduct',
          attributes: ['name'],
        },
      ],
    });

    // Combine and return the results
    const allTests = mainProductTests.concat(buildProductTests);
    allTests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return res.status(200).json({ tests: allTests });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error", error });
  }
};

const getResultsByTestIdAndProductId = async (req, res) => {
  try {
    const { testId, productId } = req.body;

    // Validate input data
    if (!testId || !productId) {
      return res.status(400).json({ error: "Invalid input data" });
    }

    const isMainProduct = productId < 5000000;

    // Define the base model, test model, and result model based on the product type
    const baseModel = isMainProduct ? MainProductTest : BuildProductTest;
    const testModel = isMainProduct ? MainProductTest : BuildProductTest;
    const resultModel = isMainProduct ? MainProductResult : BuildProductResult;


    let testDetails;

    if (isMainProduct) {
      testDetails = await testModel.findOne({
        where: { id: testId, mainProductId: productId },
        attributes: ['orderId', 'CollectionDate', 'Summary', 'Instructions', 'TestRecommendation'],
        include: [
          {
            model: Users,
            as: 'practitioner',
            attributes: ['firstName', 'lastName'],
          },
          {
            model: MainProduct,
            as: 'mainProduct',
            attributes: ['name'],
            include: [
              {
                model: TestPanel,
                as: 'testPanels',
                attributes: ['id', 'name', 'description'],
                include: [
                  {
                    model: Biomarkers,
                    as: 'biomarkers',
                    attributes: ['id', 'name', 'children_Male_References', 'children_Female_References', 'children_Male_Optimal', 'children_Female_Optimal', 'adult_Male_References', 'adult_Female_References', 'adult_Male_Optimal', 'adult_Female_Optimal', 'elder_Male_References', 'elder_Female_References', 'elder_Male_Optimal', 'elder_Female_Optimal', 'description', 'male_desc', 'female_desc'],
                    include: [{ model: Units, as: 'units' }],
                  },
                ],
              },
            ],
          },
          {
            model: MainProductResult,
            as: 'mainProductResults',
          },
        ],
      });
    } else {
      testDetails = await testModel.findOne({
        where: { id: testId, buildProductId: productId },
        attributes: ['orderId', 'CollectionDate', 'Summary', 'Instructions', 'TestRecommendation'],
        include: [
          {
            model: Users,
            as: 'practitioner',
            attributes: ['firstName', 'lastName'],
          },
          {
            model: BuildProduct,
            as: 'buildProduct',
            attributes: ['name'],
            include: [
              {
                model: Biomarkers,
                as: 'biomarkers',
                attributes: ['id', 'name', 'children_Male_References', 'children_Female_References', 'children_Male_Optimal', 'children_Female_Optimal', 'adult_Male_References', 'adult_Female_References', 'adult_Male_Optimal', 'adult_Female_Optimal', 'elder_Male_References', 'elder_Female_References', 'elder_Male_Optimal', 'elder_Female_Optimal', 'description', 'male_desc', 'female_desc'],
                include: [{ model: Units, as: 'units' }],
              },
            ],
          },
          {
            model: BuildProductResult,
            as: 'BuildProductResults', // Use the correct alias here
          },
        ],
      });
    }



    if (testDetails) {
      // Parse TestRecommendation string to array of recommendation IDs
      const recommendationIds = JSON.parse(testDetails.TestRecommendation);

      console.log(recommendationIds);
      // Fetch all recommendations corresponding to recommendationIds
      const recommendations = await Recommendations.findAll({
        where: { id: recommendationIds },
      });

      // Attach recommendations to testDetails
      testDetails.recommendations = recommendations;

      console.log(recommendations);

      return res.status(200).json({ result: testDetails, recommendations });
    }

    // If the test details are not found
    return res.status(404).json({ error: "Test ID or Product ID not found" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error", error });
  }
};

const getLatestResultsByCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;

    // Validate input data
    if (!customerId) {
      return res.status(400).json({ error: "Invalid input data" });
    }

    // Retrieve the latest MainProductTest for the customer
    const mainProductTests = await MainProductTest.findAll({
      where: { customerId },
      attributes: ['id', 'createdAt', 'Desirable', 'Abnormal', 'AtRisk', 'mainProductId'],
      include: [
        {
          model: MainProduct,
          as: 'mainProduct',
          attributes: ['name'],
        },
      ],
      order: [['createdAt', 'DESC']], // Order by createdAt in descending order
      limit: 1, // Limit the result to 1
    });

    // Retrieve the latest BuildProductTest for the customer
    const buildProductTests = await BuildProductTest.findAll({
      where: { customerId },
      attributes: ['id', 'createdAt', 'Desirable', 'Abnormal', 'AtRisk', 'buildProductId'],
      include: [

        {
          model: BuildProduct,
          as: 'buildProduct',
          attributes: ['name',],
        },
      ],
      order: [['createdAt', 'DESC']], // Order by createdAt in descending order
      limit: 1, // Limit the result to 1
    });


    const mainProductTestForBio = await MainProductTest.findAll({
      attributes: [
        'customerId',
        [Sequelize.fn('SUM', Sequelize.literal('Desirable')), 'totalDesirable'],
        [Sequelize.fn('SUM', Sequelize.literal('Abnormal')), 'totalAbnormal'],
        [Sequelize.fn('SUM', Sequelize.literal('AtRisk')), 'totalAtRisk'],
      ],
      where: { customerId },
      group: ['customerId'],
    });



    // Retrieve the latest BuildProductTest for the customer
    const buildProductTestsForBio = await BuildProductTest.findAll({
      attributes: [
        'customerId',
        [Sequelize.fn('SUM', Sequelize.literal('Desirable')), 'totalDesirable'],
        [Sequelize.fn('SUM', Sequelize.literal('Abnormal')), 'totalAbnormal'],
        [Sequelize.fn('SUM', Sequelize.literal('AtRisk')), 'totalAtRisk'],
      ],
      where: { customerId },
      group: ['customerId'],
    });





    // Combine and sort the results by createdAt in descending order
    const allTests = mainProductTests.concat(buildProductTests);
    const sortedTests = allTests.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Get the total count of MainProductTests
    const mainProductTestsCount = await MainProductTest.count({ where: { customerId } });

    // Get the total count of BuildProductTests
    const buildProductTestsCount = await BuildProductTest.count({ where: { customerId } });

    // Return the most recent test and total counts
    return res.status(200).json({
      sortedTests: sortedTests[0],
      numberOfTotalTested: mainProductTestsCount + buildProductTestsCount,
      buildProductTestsForBio,
      mainProductTestForBio
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error", error });
  }
};

const getResultsInPdf = async (req, res) => {
  try {
    const variables = req.body;

    // Read the HTML template from the file
    const htmlTemplate = await fs.readFile('src/Helpers/testResultPdf.html', 'utf-8');

    const testPanelhtmlTemplate = await fs.readFile('src/Helpers/testPanel.html', 'utf-8');

    const buildTestPanelhtmlTemplate = await fs.readFile('src/Helpers/buildTestPanel.html', 'utf-8');


    const BioMarkersPanelTemplate = await fs.readFile('src/Helpers/BioMarkerTemplate.txt', 'utf-8');

    let testPanelsHtml = htmlTemplate.replace(/<%= (.*?) %>/g, (match, p1) => variables[p1.trim()]);
    // todo:
    if (variables.testPanels.length > 0) {
      for (let i = 0; i < variables.testPanels.length; i++) {
        //inserting a test panel 
        testPanelsHtml = testPanelsHtml.replace(/<%%= InsertTestPanelTemplate %%>/g, testPanelhtmlTemplate);

        testPanelsHtml = testPanelsHtml.replace(/<%= (.*?) %>/g, (match, p1) => variables.testPanels[i][p1.trim()]);

        for (let j = 0; j < variables.testPanels[i].testPanelBiomarkers.length; j++) {
          // inserting biomarker in that test panel
          testPanelsHtml = testPanelsHtml.replace(/<%%= InsertBioMarkerTemplate %%>/g, BioMarkersPanelTemplate);

          testPanelsHtml = testPanelsHtml.replace(/<%%%= IDHTML %%%>/g, BioMarkersPanelTemplate);

          testPanelsHtml = testPanelsHtml.replace(/<%= (.*?) %>/g, (match, p1) => variables.testPanels[i].testPanelBiomarkers[j][p1.trim()]);
        }
        testPanelsHtml = testPanelsHtml.replace(/<%%= InsertBioMarkerTemplate %%>/g, ' ');
      }
    } else {

      testPanelsHtml = testPanelsHtml.replace(/<%%= InsertTestPanelTemplate %%>/g, buildTestPanelhtmlTemplate);
      for (let i = 0; i < variables.buildProductBiomarkers.length; i++) {
        //inserting a test panel 

        // inserting biomarker in that test panel
        testPanelsHtml = testPanelsHtml.replace(/<%%= InsertBioMarkerTemplate %%>/g, BioMarkersPanelTemplate);

        // testPanelsHtml = testPanelsHtml.replace(/<%%%= IDHTML %%%>/g, BioMarkersPanelTemplate);

        testPanelsHtml = testPanelsHtml.replace(/<%= (.*?) %>/g, (match, p1) => variables.buildProductBiomarkers[i][p1.trim()]);

      }
      testPanelsHtml = testPanelsHtml.replace(/<%%= InsertBioMarkerTemplate %%>/g, ' ');
    }

    // for (let i = 0; i < variables.testPanels.length; i++) {
    //   let testPanelHtml = testPanelhtmlTemplate; // Initialize test panel HTML
    //   const biomarkersCount = variables.testPanels[i].testPanelBiomarkers.length; // Count of biomarkers in current test panel

    //   // Replacing test panel placeholders with actual data
    //   testPanelHtml = testPanelHtml.replace(/<%= (.*?) %>/g, (match, p1) => variables.testPanels[i][p1.trim()]);

    //   let j; // Declare j here

    //   for (j = 0; j < biomarkersCount; j++) {
    //     let biomarkerHtml = BioMarkersPanelTemplate; // Initialize biomarker HTML

    //     // Replacing biomarker placeholders with actual data
    //     biomarkerHtml = biomarkerHtml.replace(/<%= (.*?) %>/g, (match, p1) => variables.testPanels[i].testPanelBiomarkers[j][p1.trim()]);

    //     // Insert biomarker HTML into test panel HTML
    //     testPanelHtml = testPanelHtml.replace(/<%%= InsertBioMarkerTemplate %%>/g, biomarkerHtml);
    //   }

    //   // Inserting test panel HTML into main HTML
    //   testPanelsHtml += testPanelHtml;

    //   // Check if biomarker is the last item in the last test panel
    //   if (i === variables.testPanels.length - 1 && j === biomarkersCount) {
    //     // Insert page break
    //     testPanelsHtml += '<div style="page-break-after: always;"></div>';
    //   }
    // }



    const CompletedHtmlForPDF = testPanelsHtml.replace(/<%%= InsertTestPanelTemplate %%>/g, ' ');

    const replacedHtml = CompletedHtmlForPDF.replace(/<%= (.*?) %>/g, (match, p1) => variables[p1.trim()]);

    const browser = await puppeteer.launch({
      headless: "new",
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    const page = await browser.newPage();

    // Set the content of the page to your HTML template
    await page.setContent(replacedHtml);

    // Generate the PDF
    const pdfBuffer = await page.pdf({ format: 'A2' });

    // Close the browser
    await browser.close();

    // Set the Content-Disposition header for download
    res.setHeader('Content-Disposition', 'attachment; filename="generated-pdf.pdf"');

    // Send the PDF in the response
    res.contentType('application/pdf');
    if (pdfBuffer) {
      return res.send(pdfBuffer);
    }

    // If the test details are not found
    return res.status(404).json({ error: "Test ID or Product ID not found" });
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ success: false, message: 'Error generating PDF' });
  }
};

const getHistory = async (req, res) => {
  try {
    const { biomarkerID, customerID } = req.body;

    // Validate input data
    if (!biomarkerID || !customerID) {
      return res.status(400).json({ error: "Biomarker ID and Customer ID are required" });
    }

    // Fetch history of MainProductResults for the given biomarker and customer
    const mainProductResults = await db.MainProductResult.findAll({
      where: { BiomarkerID: biomarkerID, customerId: customerID },
      include: [
        {
          model: db.MainProductTest,
          as: 'mainProductTest',
          include: [
            {
              model: db.Order,
              as: 'order',
            },
          ],
        },
        {
          model: db.MainProducts,
          as: 'mainProduct',
        },
      ],
    });

    // Fetch history of BuildProductResults for the given biomarker and customer
    const buildProductResults = await db.BuildProductResult.findAll({
      where: { BiomarkerID: biomarkerID, customerId: customerID },
      include: [
        {
          model: db.BuildProductTest,
          as: 'buildProductTest',
          include: [
            {
              model: db.Order,
              as: 'order',
            },
          ],
        },
        {
          model: db.BuildProducts,
          as: 'buildProduct',
        },
      ],
    });

    // Combine the results
    const allResults = [...mainProductResults, ...buildProductResults];

    // Group the results by month and year
    const groupedResults = {};
    allResults.forEach(result => {
      let date;
      if (result.mainProductTest) {
        date = new Date(result.mainProductTest.createdAt);
      } else if (result.buildProductTest) {
        date = new Date(result.buildProductTest.createdAt);
      }
      const yearMonth = `${date.getFullYear()}-${date.getMonth() + 1}`;
      const formattedDate = `${date.getDate()} ${getMonthName(date.getMonth()).slice(0, 3)}`; // Format date as desired
      if (!groupedResults[yearMonth]) {
        groupedResults[yearMonth] = [];
      }
      groupedResults[yearMonth].push({ result: result.Result, createdAt: formattedDate });
    });

    const lastKeys = Object.keys(groupedResults).slice(-10);

    // Extract the corresponding values for the last 10 keys
    const last10Results = lastKeys.reduce((acc, key) => {
      acc[key] = groupedResults[key];
      return acc;
    }, {});

    return res.status(200).json({ history: last10Results });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const getTestedMatchingBiomarkerByCustomer = async (req, res) => {
  try {
    const { customerId } = req.params;

    // Validate input data
    if (!customerId) {
      return res.status(400).json({ error: "Invalid input data" });
    }

    // Fetching all biomarkers
    const biomarkers = await Biomarker.findAll({
      attributes: ['id', 'name'],
      order: [['id', 'DESC']],
    });

    // Fetching MainProductResult data
    const mainProductResults = await MainProductResult.findAll({
      where: { customerId },
      attributes: ['optimalMinPerc', 'optimalMaxPerc', 'resultPerc', 'biomarkerName'],
    });

    // Fetching BuildProductResult data
    const buildProductResults = await BuildProductResult.findAll({
      where: { customerId },
      attributes: ['optimalMinPerc', 'optimalMaxPerc', 'resultPerc', 'biomarkerName'],
    });

    let matchingBiomarkersCount = 0;

    const biomarkerResults = biomarkers.map(biomarker => {
      let biomarkerNameLower = biomarker.name.trim().toLowerCase();
      let matchingMainProduct = mainProductResults.find(p => p.biomarkerName.trim().toLowerCase() === biomarkerNameLower);
      let matchingBuildProduct = buildProductResults.find(p => p.biomarkerName.trim().toLowerCase() === biomarkerNameLower);

      let isMatchedInMain = false;
      let isMatchedInBuild = false;
      let isTested = false;

      if (matchingMainProduct) {
        isMatchedInMain = matchingMainProduct.resultPerc >= matchingMainProduct.optimalMinPerc
          && matchingMainProduct.resultPerc <= matchingMainProduct.optimalMaxPerc;
        isTested = true;
      }

      if (matchingBuildProduct) {
        isMatchedInBuild = matchingBuildProduct.resultPerc >= matchingBuildProduct.optimalMinPerc
          && matchingBuildProduct.resultPerc <= matchingBuildProduct.optimalMaxPerc;
        isTested = true;
      }

      let matchingStatus;
      if (isMatchedInMain || isMatchedInBuild) {
        matchingBiomarkersCount++;
        matchingStatus = 1;
      } else if (isTested) {
        matchingStatus = 0;
      } else {
        matchingStatus = 2;
      }

      return {
        Biomarker: biomarker.name.trim(),
        MatchingStatus: matchingStatus,
        isTested: isTested ? 1 : 0
      };
    });

    const overallPercentage = (matchingBiomarkersCount * 100) / biomarkers.length;

    return res.status(200).json({
      OverallPercentage: overallPercentage,
      matchingBiomarkersCount: matchingBiomarkersCount,
      numberofBiomarker: biomarkers.length,
      BiomarkerResults: biomarkerResults
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error", error });
  }
};

// Helper function to get month name
const getMonthName = (monthIndex) => {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return months[monthIndex];
};

const addInstructions = async (req, res) => {
  try {
    const { testID, instruction, productID, practitionerName, customerEmail, productName } = req.body;

    let model;

    if (productID >= 5000000) {
      model = BuildProductTest;
    }
    else {
      model = MainProductTest
    }

    const status = await model.update({
      Instructions: instruction
    }, {
      where: {
        id: testID
      }
    })

    if (status[0] === 0) {
      return res.status(400).send({ message: status })
    }

    await Notification.create({
      activity: `${practitionerName} has added notes for your test ${productName}.`,
      practitionerEmail: customerEmail
    })

    return res.status(200).send({ message: "Updated Successfully" })

  }
  catch (err) {
    console.log(err);
    return res.status(500).send({ message: "Internal Server Error" })
  }
}

// const calculateScores = async (req, res) => {
//   const { customerId } = req.params;
//   try {
//     // Fetch biomarkers with heartScore true
//     const biomarkers = await Biomarkers.findAll({
//       where: {
//         heartScore: true
//       }
//     });

//     const biomarkerIds = biomarkers.map(b => b.id);
//     const totalBiomarkersCount = biomarkers.length;
//     const minRequiredTestedCount = Math.ceil(0.75 * totalBiomarkersCount);

//     const mainProductTestedCount = await MainProductResult.findAll({
//       attributes: ['BiomarkerID', [sequelize.fn('COUNT', sequelize.col('BiomarkerID')), 'count']],
//       where: {
//         BiomarkerID: biomarkerIds,
//         customerId: customerId
//       },
//       group: ['BiomarkerID']
//     });

//     const buildProductTestedCount = await BuildProductResult.findAll({
//       attributes: ['BiomarkerID', [sequelize.fn('COUNT', sequelize.col('BiomarkerID')), 'count']],
//       where: {
//         BiomarkerID: biomarkerIds,
//         customerId: customerId
//       },
//       group: ['BiomarkerID']
//     });

//     const mainProductTotalTestedCount = mainProductTestedCount.reduce((acc, curr) => acc + curr.get('count'), 0);
//     const buildProductTotalTestedCount = buildProductTestedCount.reduce((acc, curr) => acc + curr.get('count'), 0);
//     const totalTestedCount = mainProductTotalTestedCount + buildProductTotalTestedCount;

//     if (totalTestedCount < minRequiredTestedCount) {
//       return res.json({
//         message: 'Insufficient biomarkers tested.', heartScore: 0, key: false
//       });
//     }

//     // Count the number of biomarkers with status "optimal"
//     const optimalBiomarkerCount = await MainProductResult.count({
//       where: {
//         BiomarkerID: biomarkerIds,
//         customerId: customerId,
//         status: 'desirable'
//       }
//     }) + await BuildProductResult.count({
//       where: {
//         BiomarkerID: biomarkerIds,
//         customerId: customerId,
//         status: 'desirable'
//       }
//     });

//     const heartScore = (optimalBiomarkerCount / biomarkers.length)

//     return res.status(200).send({
//       heartScore, key: true
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Internal Server Error' });
//   }
// };

// const calculateHealthScore = async (req, res) => {
//   const { customerId } = req.params;
//   try {
//     const biomarkers = await Biomarkers.findAll({
//       where: {
//         healthScore: true
//       }
//     });

//     const biomarkerIds = biomarkers.map(b => b.id);
//     const totalBiomarkersCount = biomarkers.length;
//     const minRequiredTestedCount = Math.ceil(0.75 * totalBiomarkersCount);

//     const mainProductTestedCount = await MainProductResult.findAll({
//       attributes: ['BiomarkerID', [sequelize.fn('COUNT', sequelize.col('BiomarkerID')), 'count']],
//       where: {
//         BiomarkerID: biomarkerIds,
//         customerId: customerId
//       },
//       group: ['BiomarkerID']
//     });

//     const buildProductTestedCount = await BuildProductResult.findAll({
//       attributes: ['BiomarkerID', [sequelize.fn('COUNT', sequelize.col('BiomarkerID')), 'count']],
//       where: {
//         BiomarkerID: biomarkerIds,
//         customerId: customerId
//       },
//       group: ['BiomarkerID']
//     });

//     const mainProductTotalTestedCount = mainProductTestedCount.reduce((acc, curr) => acc + curr.get('count'), 0);
//     const buildProductTotalTestedCount = buildProductTestedCount.reduce((acc, curr) => acc + curr.get('count'), 0);
//     const totalTestedCount = mainProductTotalTestedCount + buildProductTotalTestedCount;

//     if (totalTestedCount < minRequiredTestedCount) {
//       return res.json({
//         message: 'Insufficient biomarkers tested.', healthScore: 0, key: false
//       });
//     }

//     const optimalBiomarkerCount = await MainProductResult.count({
//       where: {
//         BiomarkerID: biomarkerIds,
//         customerId: customerId,
//         status: 'desirable'
//       }
//     }) + await BuildProductResult.count({
//       where: {
//         BiomarkerID: biomarkerIds,
//         customerId: customerId,
//         status: 'desirable'
//       }
//     });

//     const healthScore = (optimalBiomarkerCount / biomarkers.length)

//     return res.status(200).send({
//       healthScore, key: true
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: 'Internal Server Error' });
//   }
// };
//health scores
const calculateHealthScore = async (req, res) => {
  const { customerId } = req.params;
  try {
    const biomarkers = await Biomarkers.findAll({
      where: {
        healthScore: true
      }
    });

    const biomarkerIds = biomarkers.map(b => b.id);
    const totalBiomarkersCount = biomarkers.length;
    const minRequiredTestedCount = Math.ceil(0.75 * totalBiomarkersCount);

    const mainProductTestedCount = await MainProductResult.findAll({
      attributes: ['BiomarkerID', [sequelize.fn('COUNT', sequelize.col('BiomarkerID')), 'count']],
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId
      },
      group: ['BiomarkerID']
    });

    const buildProductTestedCount = await BuildProductResult.findAll({
      attributes: ['BiomarkerID', [sequelize.fn('COUNT', sequelize.col('BiomarkerID')), 'count']],
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId
      },
      group: ['BiomarkerID']
    });

    const mainProductTotalTestedCount = mainProductTestedCount.reduce((acc, curr) => acc + curr.get('count'), 0);
    const buildProductTotalTestedCount = buildProductTestedCount.reduce((acc, curr) => acc + curr.get('count'), 0);
    const totalTestedCount = mainProductTotalTestedCount + buildProductTotalTestedCount;

    if (totalTestedCount < minRequiredTestedCount) {
      return res.json({
        message: 'Insufficient biomarkers tested.', healthScore: 0, key: false
      });
    }

    const optimalBiomarkerCount = await MainProductResult.count({
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId,
        status: 'desirable'
      }
    }) + await BuildProductResult.count({
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId,
        status: 'desirable'
      }
    });

    const healthScore = (optimalBiomarkerCount / biomarkers.length)

    return res.status(200).send({
      healthScore, key: true
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

//health scores for customer
const calculateHealthScoresForCustomers = async (req, res) => {
  const { gender, dob } = req.params;
  try {
    const age = calculateAge(dob);

    // Fetch customers based on gender and age
    const customers = await Customer.findAll({
      where: {
        gender: gender,
        dob: dob
      }
    });

    const scoresDistribution = {
      '0-35': 0,
      '36-70': 0,
      '71-100': 0
    };

    for (const customer of customers) {
      const { healthScore } = await calculateHealthScore({ params: { customerId: customer.id } });
      if (healthScore > 0 && healthScore <= 0.35) {
        scoresDistribution['0-35']++;
      } else if (healthScore > 0.35 && healthScore <= 0.70) {
        scoresDistribution['36-70']++;
      } else if (healthScore > 0.70 && healthScore <= 1) {
        scoresDistribution['71-100']++;
      }
    }

    // Send the response with status 200 and JSON object containing age and scoresDistribution
    return res.status(200).json({ age, scoresDistribution });
  } catch (err) {
    // console.error(err);
    // Send error response with status 500 and JSON object containing error message
    return res.status(500).json({ error: 'Internal Server Error' });
  }
};


//heart scores
const calculateScores = async (req, res) => {
  const { customerId } = req.params;
  try {
    // Fetch biomarkers with heartScore true
    const biomarkers = await Biomarkers.findAll({
      where: {
        heartScore: true
      }
    });

    const biomarkerIds = biomarkers.map(b => b.id);
    const totalBiomarkersCount = biomarkers.length;
    const minRequiredTestedCount = Math.ceil(0.75 * totalBiomarkersCount);

    const mainProductTestedCount = await MainProductResult.findAll({
      attributes: ['BiomarkerID', [sequelize.fn('COUNT', sequelize.col('BiomarkerID')), 'count']],
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId
      },
      group: ['BiomarkerID']
    });

    const buildProductTestedCount = await BuildProductResult.findAll({
      attributes: ['BiomarkerID', [sequelize.fn('COUNT', sequelize.col('BiomarkerID')), 'count']],
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId
      },
      group: ['BiomarkerID']
    });

    const mainProductTotalTestedCount = mainProductTestedCount.reduce((acc, curr) => acc + curr.get('count'), 0);
    const buildProductTotalTestedCount = buildProductTestedCount.reduce((acc, curr) => acc + curr.get('count'), 0);
    const totalTestedCount = mainProductTotalTestedCount + buildProductTotalTestedCount;

    if (totalTestedCount < minRequiredTestedCount) {
      return res.json({
        message: 'Insufficient biomarkers tested.', heartScore: 0, key: false
      });
    }

    // Count the number of biomarkers with status "optimal"
    const optimalBiomarkerCount = await MainProductResult.count({
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId,
        status: 'desirable'
      }
    }) + await BuildProductResult.count({
      where: {
        BiomarkerID: biomarkerIds,
        customerId: customerId,
        status: 'desirable'
      }
    });

    const heartScore = (optimalBiomarkerCount / biomarkers.length)

    return res.status(200).send({
      heartScore, key: true
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};

//heart scores for customer
const calculateHeartScoresForCustomers = async (req, res) => {
  const { gender, dob } = req.params;
  try {

    const age = calculateAge(dob);

    const customers = await Customer.findAll({
      where: {
        gender: gender,
        dob: dob
      }
    });

    const scoresDistribution = {
      '0-35': 0,
      '36-70': 0,
      '71-100': 0
    };

    for (const customer of customers) {
      const { heartScore } = await calculateScores({ params: { customerId: customer.id } });
      if (heartScore > 0 && heartScore <= 0.35) {
        scoresDistribution['0-35']++;
      } else if (heartScore > 0.35 && heartScore <= 0.70) {
        scoresDistribution['36-70']++;
      } else if (heartScore > 0.70 && heartScore <= 1) {
        scoresDistribution['71-100']++;
      }
    }

    res.status(200).json({ age, scoresDistribution });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
};


module.exports = {
  addInstructions,
  addResult,
  getResultsByCustomer,
  getResultsByTestIdAndProductId,
  getLatestResultsByCustomer,
  getResultsInPdf,
  getHistory,
  getTestedMatchingBiomarkerByCustomer,
  calculateScores,
  calculateHeartScoresForCustomers,
  calculateHealthScore,
  calculateHealthScoresForCustomers
};
