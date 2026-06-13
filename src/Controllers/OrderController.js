const db = require("../../models"); // Update the path accordingly
const { generateInvoiceNumber, calculateAge, generateRandomPassword } = require("../Helpers/otpGenerator");
const stripe = require('stripe')(process.env.SK);
const fs = require('fs').promises;
const puppeteer = require("puppeteer");
const { Op } = require('sequelize');
const { sendInvoiceEmail, sendPasswordToNewCustomer } = require('../Mailers/Mail');
const { hashPassword } = require('../Helpers/Hash');


const MainProducts = db.MainProducts;
const BuildProducts = db.BuildProducts;
const Order = db.Order;
const Customer = db.Customer;
const MainProductOrders = db.MainProductOrders
const BuildProductOrders = db.BuildProductOrders
const orderLogs = db.orderLogs;
const Notification = db.Notification
const MainProductResult = db.MainProductResult;
const MainProductTest = db.MainProductTest;
const BuildProductResult = db.BuildProductResult;
const BuildProductTest = db.BuildProductTest;
const activity = db.orderLogs;
const Recommendations = db.Recommendations
const CustomerRecommendation = db.CustomerRecommendation

const paymentIntent = async (req, res) => {
  try {
    let { total, products } = req.body;

    if (!total || !products) {
      return res.status(400).send({ message: "Total Amount and Products are required" });
    }

    const productDetails = await Promise.all(
      products.map(async (product) => {
        let details;

        if (product.id < 5000000) {
          details = await MainProducts.findByPk(product.id);
        } else if (product.id >= 5000000) {
          details = await BuildProducts.findByPk(product.id);
        }

        if (!details) {
          throw new Error(`Product with ID ${product.id} not found`);
        }

        const itemPrice = product.salePrice > 0 ? product.salePrice : product.regularPrice;

        return {
          productType: product.id < 5000000 ? "MainProduct" : "BuildProduct",
          details,
          quantity: product.quantity,
          itemPrice,
        };
      })
    );

    let calculatedTotal = productDetails.reduce(
      (accumulator, { details }) => {
        const price = details.salePrice > 0 ? parseFloat(details.salePrice) : parseFloat(details.regularPrice);
        return accumulator + price;
      }, 0,

    );

    console.log(calculatedTotal);

    if (((calculatedTotal * 1.1).toFixed(2)) != total) {
      console.log(((calculatedTotal * 1.1).toFixed(2)), total, "op");
      return res.status(403).json({ error: "Invalid total amount" });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: total * 100,
      currency: 'usd',
      payment_method_types: ['card'],
      setup_future_usage: 'off_session',
    });

    console.log('PaymentIntent Status before confirmation:', paymentIntent.status);
    if (paymentIntent.status === 'succeeded') {
      return res.json({ message: "just tesing 63", clientSecret: paymentIntent.client_secret });
    }
    if (paymentIntent.status === 'requires_payment_method') {
      try {
        const confirmedPaymentIntent = await stripe.paymentIntents.confirm(
          paymentIntent.id,
          {
            payment_method: 'pm_card_visa',
            return_url: 'https://optimamod4.webdevelopmentsolution.com.au/',
          }
        );

        console.log('PaymentIntent Status after confirmation:', confirmedPaymentIntent.status);

        if (confirmedPaymentIntent.status === 'succeeded') {
          return res.json({ message: "just tesing 78", clientSecret: confirmedPaymentIntent.client_secret });
        } else {
          return res.status(500).json({ error: "PaymentIntent confirmation failed" });
        }
      } catch (confirmationError) {
        console.error("Error during PaymentIntent confirmation:", confirmationError);
        return res.status(500).json({ error: "PaymentIntent confirmation failed" });
      }
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

const addOrder = async (req, res) => {

  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  const t = await db.sequelize.transaction();

  try {
    const { customerId, total, products, practitionerView, specialInstructions } = req.body;


    // const resultArray = createBiomarkersArray(products);

    if (!customerId || !total || !products) {
      return res.status(400).send({ message: "Customer ID, Total Amount and Products are required" })
    }

    const productDetails = await Promise.all(
      products.map(async (product) => {
        if (product.id < 5000000) {
          const mainProduct = await MainProducts.findByPk(product.id, {
            transaction: t,
          });

          if (!mainProduct || mainProduct.isDeleted) {
            throw new Error(`MainProduct with ID ${product.id} not found`);
          }

          return {
            productType: "MainProduct",
            details: mainProduct,
            quantity: product.quantity,
            itemPrice: product.salePrice > 0 ? product.salePrice : product.regularPrice
          };
        } else if (product.id >= 5000000) {
          const buildProduct = await BuildProducts.findByPk(product.id, {
            transaction: t,
          });

          if (!buildProduct || buildProduct.isDeleted) {
            throw new Error(`BuildProduct with ID ${product.id} not found`);
          }

          return {
            productType: "BuildProduct",
            details: buildProduct,
            quantity: product.quantity,
            itemPrice: product.salePrice > 0 ? product.salePrice : product.regularPrice
          };
        }
      })
    );

    // Verify the total based on product quantities and prices fetched from the database
    const calculatedTotal = productDetails.reduce(
      (accumulator, { details, quantity }) => {
        const price = details.salePrice > 0 ? details.salePrice : details.regularPrice;
        console.log(price)
        return accumulator + price * quantity;
      },
      0
    );

    console.log(parseFloat(calculatedTotal * 1.1).toFixed(2), total,);
    // if (calculatedTotal !== total) {
    if (((calculatedTotal * 1.1)).toFixed(2) != total) {
      await t.rollback(); // Rollback the transaction
      return res.status(403).json({ error: "Invalid total amount" });
    }

    const inv = generateInvoiceNumber(customerId)

    const order = await Order.create(
      {
        customerId,
        totalPrice: total,
        status: "IN PROGRESS",
        specialInstructions: specialInstructions,
        practitionerView: practitionerView,
        invoiceNumber: inv
      },
      { transaction: t }
    );

    // Associate products with the order
    await Promise.all(
      productDetails.map(async ({ productType, details, quantity }) => {
        const itemPrice = details.salePrice > 0 ? details.salePrice : details.regularPrice;
        if (productType === "MainProduct") {
          const mainProductOrder = await order.addMainProducts(details, {
            through: { quantity, itemPrice, customerId },
            transaction: t,
          });
        } else if (productType === "BuildProduct") {
          await order.addBuildProducts(details, {
            through: { quantity, itemPrice, customerId },
            transaction: t,
          });
        }
      })
    );



    const CustomerDetails = await Customer.findByPk(customerId, {
      transaction: t,
      attributes: ['id', 'firstName', 'lastName', 'email', 'address', 'dob', 'city', 'state', 'gender', 'mobile']
    });

    const convertedData = await convertData(CustomerDetails, inv, productDetails);
    const DataForInvoiceEmail = convertDataForEmail(convertedData, order);

    generateAndSendPDFs(DataForInvoiceEmail, convertedData, CustomerDetails?.email);

    await Notification.create({ activity: `Your order has been successfully placed with the following invoice number: ${inv}. We will process your order promptly. Thank you for choosing our services!`, practitionerEmail: CustomerDetails?.email })
    //  await Notification.create({activity: `Order with invoice # ${inv} has been created`, practitionerEmail: CustomerDetails?.email})




    await t.commit(); // Commit the transaction
    res.status(201).json({ message: "Order placed successfully", invoiceNumber: inv });
  } catch (error) {

    console.log(error);

    await t.rollback(); // Rollback the transaction in case of an error
    res.status(500).json({ error: "Internal Server Error", error });
  }
};

const checkOrder = async (req, res) => {

  if (req.user.role != 3) {
    return res.status(401).send({ message: "Unauthorized" });
  }

  try {
    const { customerId, total, products } = req.body;


    // const resultArray = createBiomarkersArray(products);

    if (!customerId || !total || !products) {
      return res.status(400).send({ message: "Customer ID, Total Amount and Products are required" })
    }

    const productDetails = await Promise.all(
      products.map(async (product) => {
        if (product.id < 5000000) {
          const mainProduct = await MainProducts.findByPk(product.id, {
            transaction: t,
          });

          if (!mainProduct || mainProduct.isDeleted) {
            throw new Error(`MainProduct with ID ${product.id} not found`);
          }

          return {
            productType: "MainProduct",
            details: mainProduct,
            quantity: product.quantity,
            itemPrice: product.salePrice > 0 ? product.salePrice : product.regularPrice
          };
        } else if (product.id >= 5000000) {
          const buildProduct = await BuildProducts.findByPk(product.id, {
            transaction: t,
          });

          if (!buildProduct || buildProduct.isDeleted) {
            throw new Error(`BuildProduct with ID ${product.id} not found`);
          }

          return {
            productType: "BuildProduct",
            details: buildProduct,
            quantity: product.quantity,
            itemPrice: product.salePrice > 0 ? product.salePrice : product.regularPrice
          };
        }
      })
    );

    // Verify the total based on product quantities and prices fetched from the database
    const calculatedTotal = productDetails.reduce(
      (accumulator, { details, quantity }) => {
        const price = details.salePrice > 0 ? details.salePrice : details.regularPrice;
        console.log(price)
        return accumulator + price * quantity;
      },
      0
    );

    console.log(calculatedTotal * 1.1, total);

    // if (calculatedTotal !== total) {
    if ((calculatedTotal + (calculatedTotal * 0.1)) !== total) {
      return res.status(403).json({ error: "Invalid total amount" });
    }

    const CustomerDetails = await Customer.findByPk(customerId, {
      transaction: t,
      attributes: ['id', 'firstName', 'lastName', 'status']
    });

    if (CustomerDetails.status === "INACTIVE") {
      return res.status(400).send({ message: "Customer has been deactivated" })
    }



    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error", error });
  }
};

function extractBiomarkerNames(data) {
  let biomarkerNames = [];

  try {

    data.biomarkersArray.forEach((entry) => {
      if (entry.biomarkers) {
        entry.biomarkers.forEach((biomarker) => {
          biomarkerNames.push(biomarker.name);
        });
      } else if (entry.testPanels) {
        entry.testPanels.forEach((panel) => {
          panel.biomarkers.forEach((biomarker) => {
            biomarkerNames.push(biomarker.name);
          });
        });
      }
    });

    return biomarkerNames;
  }
  catch (err) {
    console.log(err);
    return biomarkerNames
  }

}

const createBiomarkersArray = async (req, res) => {
  const biomarkersArray = [];
  try {
    // Use Promise.all to wait for all promises to resolve
    await Promise.all(ids.map(async (id) => {
      const biomarkers = await getBiomarkers(id);
      console.log(biomarkers);
      biomarkersArray.push(biomarkers);
    }));

    const data = extractBiomarkerNames({ biomarkersArray })

    return res.status(200).json({ data, biomarkersArray });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const getBiomarkers = async (id) => {
  try {
    let data;
    if (id >= 5000000) {
      data = await BuildProducts.findOne({
        where: { id: id },
        attributes: [],
        include: [
          {
            model: db.Biomarkers,
            as: "biomarkers",
            attributes: ['name']
          }
        ]
      });
    } else {
      // Handle the case for ids <= 5000000
      data = await MainProducts.findOne({
        where: { id: id },
        attributes: [],
        include: [
          {
            model: db.TestPanel,
            as: "testPanels",
            attributes: ['id'],
            include: [
              {
                model: db.Biomarkers,
                as: "biomarkers",
                attributes: ['name'],

              }
            ]
          }
        ]
      });
    }
    return data;
  } catch (err) {
    console.log(err);
    throw err; // Re-throw the error to be caught by the caller
  }
};

const generateAndSendPDFs = async (dataForInvoice, dataArray, recipientEmail) => {
  try {
    const pdfBuffers = [];

    for (let index = 0; index < dataArray.length; index++) {
      const data = dataArray[index];
      const htmlTemplate = await fs.readFile('src/Helpers/referrelForm.html', 'utf-8');


      const biomarkersHTML = data.Biomarker.map((biomarker, index) => `
  <li class="mb-2"
    style="margin: 0px; padding: 0px; box-sizing: border-box; -webkit-print-color-adjust: exact; color: #4f6367;">
    <img
      src="https://optimamod3.webdevelopmentsolution.com.au/static/media/ticktestrequired.57f2fe484aadb5a65703e15ef9e6f378.svg"
      alt
      style="margin: 0px; padding: 0px; box-sizing: border-box; -webkit-print-color-adjust: exact;">
      ${biomarker}
  </li>`).join('');

      const BiomarkersHtml = htmlTemplate.replace(/<%= Biomarker %>/g, biomarkersHTML);


      const replacedHtml = BiomarkersHtml.replace(/<%= (.*?) %>/g, (match, p1) => data[p1.trim()]);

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

      pdfBuffers.push(pdfBuffer);
    }



    await sendInvoiceEmail(dataForInvoice, pdfBuffers, recipientEmail);

    // Assuming that all PDFs are successfully generated and sent
    return true;
  } catch (error) {
    console.error('Error generating or sending PDFs:', error);
    throw error; // Re-throw the error to be caught by the calling code
  }
};

function convertToFormattedDate(isoDateString) {
  const dateObject = new Date(isoDateString);
  return dateObject.toLocaleDateString('en-AU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

async function convertData(customer, inv, product) {
  const result = [];

  try {
    for (const productItem of product) {
      let instructionsArray = ["", "", "", ""];
      if (productItem.details.instructions) {
        instructionsArray = productItem.details.instructions.split('^^^');
      }



      const biomarker = await getBiomarkers(productItem.details.id);
      let biomarkerNames;
      if (productItem.details.id >= 5000000) {
        biomarkerNames = biomarker.biomarkers.map((item) => item.name);
      }
      else {
        biomarkerNames = biomarker.testPanels.map((panel) => panel.biomarkers.map((item) => item.name));
      }



      const convertedObject = {
        id: customer.id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        address: customer.address,
        dob: convertToFormattedDate(customer.dob),
        city: customer.city,
        state: customer.state,
        mobile: customer.mobile,
        gender: customer.gender,
        inv: inv,
        ProductType: productItem.productType,
        ProductName: productItem.details.name,
        Biomarkertrial: biomarker,
        Biomarker: biomarkerNames,

        ProductInstructions1: instructionsArray[0],
        ProductInstructions2: instructionsArray[1],
        ProductInstructions3: instructionsArray[2],
        ProductInstructions4: instructionsArray[3],
        ProductQuantity: productItem.quantity,
        ProductPrice: productItem.itemPrice,
        ProductRegularPrice: productItem.details.regularPrice,
        ProductSalePrice: productItem.details.salePrice,
      };

      result.push(convertedObject);
    }

    return result
  }
  catch (err) {
    console.log(err);
    throw err;
  }
}

const TRialForPDF = async (req, res) => {
  try {
    const { CustomerDetails, inv, productDetails, order } = req.body;

    const convertedData = await convertData(CustomerDetails, inv, productDetails);

    const DataForInvoiceEmail = convertDataForEmail(convertedData, order);



    const SEND = await generateAndSendPDFs(DataForInvoiceEmail, convertedData, "mfarzi104@gmail.com");
    if (SEND) {
      return res.status(200).json({ message: "success", convertedData, DataForInvoiceEmail });
    } else {
      return res.status(400).json({ error: "Internal Server Error", err });
    }
  }
  catch (err) {
    return res.status(500).json({ error: "Internal Server Error", err });
  }
};

const convertDataForEmail = (Data, order) => {
  try {
    console.log("Data For Invoice\n", Data);
    const result = {
      InvoiceNumber: Data[0].inv,
      ClientName: Data[0].firstName + " " + Data[0].lastName,
      Address: Data[0].address + " " + Data[0].city + " " + Data[0].state,
      Phone: Data[0].mobile,
      OrderId: order.id,
      Subtotal: (order.totalPrice / 1.1).toFixed(2),
      GST: (order.totalPrice - (order.totalPrice / 1.1)).toFixed(2),
      TotalPrice: order.totalPrice,
      Product: [...Data],
      currentDate: new Date().toLocaleDateString('en-AU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })

    };
    return result;

  }
  catch (err) {
    console.log(err);
    throw err;
  }

};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.findAll({
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: ['firstName', 'lastName', 'mobile'],
        },
      ],
      where: {
        totalPrice: {
          [Op.not]: null
        }
      },
      attributes: ['id', 'totalPrice', 'status', 'createdAt', "invoiceNumber"],
      order: [['id', 'DESC']],
    });

    return res.status(200).json({ orders });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const getOrderById = async (req, res) => {
  try {
    const orderId = req.params.id;

    const order = await Order.findOne({
      where: { id: orderId },
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: ['firstName', 'lastName', 'mobile', "state", "city", "address", "id"],
        },
        {
          model: orderLogs,
          as: "orderLogs",
          order: [['createdAt', 'DESC']],
        },
        {
          model: MainProducts, // Assuming you have a model named MainProductOrders
          as: "mainProducts", // This should match the alias used in the Order model
          attributes: ['id', 'name', 'testKit'], // Add the attributes you want to retrieve
          include: [
            {
              model: db.TestPanel,
              as: "testPanels",
              attributes: ['name'],
              include: [{ model: db.Biomarkers, as: "biomarkers", attributes: ["name"] }],
            },
          ]
        },
        {
          model: BuildProducts, // Assuming you have a model named BuildProductOrders
          as: "buildProducts", // This should match the alias used in the Order model
          attributes: ['id', 'name', 'testKit'], // Add the attributes you want to retrieve
          include: [{ model: db.Biomarkers, as: "biomarkers", attributes: ["name"] }],
        },

      ],
      attributes: ['id', 'invoiceNumber', 'totalPrice', 'status', 'createdAt'],
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    return res.status(200).json({ order });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const getLatestOrders = async (req, res) => {
  try {
    const data = await Order.findAll({
      limit: 5,
      order: [['id', 'DESC']],
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: ['firstName', 'lastName'],
          where: { isDeleted: false }, // Condition to filter out deleted customers
        },
      ],
      attributes: ['id', 'totalPrice', 'status', 'createdAt', 'invoiceNumber'],
    });

    return res.status(200).send({ message: data });
  }
  catch (err) {
    return res.status(500).send({ message: "Internal Server Error" });
  }
};

const getTests = async (req, res) => {
  try {
    const { id } = req.params;

    const orders = await Order.findAll({
      where: { customerId: id },
      attributes: ['id'],
      include: [
        {
          model: Customer,
          as: "customer",
          attributes: ['firstName', 'lastName', 'dob', "gender", "id"],
        },
        {
          model: MainProducts, // Assuming you have a model named MainProductOrders
          as: "mainProducts", // This should match the alias used in the Order model
          attributes: ['id', 'name', 'testKit'], // Add the attributes you want to retrieve
          through: {
            model: MainProductOrders,
            where: {
              status: { [Op.or]: ['IN PROGRESS', 'PENDING'] }
            }, // Filter MainProductOrders by status
          },
          include: [
            {
              model: db.TestPanel,
              as: "testPanels",
              attributes: ['id', 'name'],
              include: [{ model: db.Biomarkers, as: "biomarkers", attributes: ['id', 'name', 'children_Male_References', 'children_Female_References', 'children_Male_Optimal', 'children_Female_Optimal', 'adult_Male_References', 'adult_Female_References', 'adult_Male_Optimal', 'adult_Female_Optimal', 'elder_Male_References', 'elder_Female_References', 'elder_Male_Optimal', 'elder_Female_Optimal', 'description', 'male_desc', 'female_desc'], include: [{ model: db.Units, as: "units" }] }],
            },
          ],
        },
        {
          model: BuildProducts,
          as: "buildProducts",
          attributes: ['id', 'name', 'testKit'],
          through: {
            model: BuildProductOrders,
            where: {
              status: { [Op.or]: ['IN PROGRESS', 'PENDING'] }
            }, // Filter BuildProductOrders by status
          },
          include: [{ model: db.Biomarkers, as: "biomarkers", attributes: ['id', 'name', 'children_Male_References', 'children_Female_References', 'children_Male_Optimal', 'children_Female_Optimal', 'adult_Male_References', 'adult_Female_References', 'adult_Male_Optimal', 'adult_Female_Optimal', 'elder_Male_References', 'elder_Female_References', 'elder_Male_Optimal', 'elder_Female_Optimal', 'description', 'male_desc', 'female_desc'], include: [{ model: db.Units, as: "units" }] }],
        },
      ],
    });

    if (!orders || orders.length === 0) {
      return res.status(404).json({ error: "No orders found for the user" });
    }

    const userProducts = orders.map(order => {
      const mainProducts = order.mainProducts.map(product => ({
        id: product.id,
        name: product.name,
        testKit: product.testKit,
        testPanels: product.testPanels.map(panel => ({
          id: panel.id,
          name: panel.name,
          biomarkers: panel.biomarkers.map(biomarker => ({
            id: biomarker.id,
            name: biomarker.name,

            childrenMaleReferences: biomarker.children_Male_References,
            childrenFemaleReferences: biomarker.children_Female_References,
            childrenMaleOptimal: biomarker.children_Male_Optimal,
            childrenFemaleOptimal: biomarker.children_Female_Optimal,

            adultMaleReferences: biomarker.adult_Male_References,
            adultFemaleReferences: biomarker.adult_Female_References,
            adultMaleOptimal: biomarker.adult_Male_Optimal,
            adultFemaleOptimal: biomarker.adult_Female_Optimal,

            elderMaleReferences: biomarker.elder_Male_References,
            elderFemaleReferences: biomarker.elder_Female_References,
            elderMaleOptimal: biomarker.elder_Male_Optimal,
            elderFemaleOptimal: biomarker.elder_Female_Optimal,

            desc: biomarker?.description,
            male_desc: biomarker?.male_desc,
            female_desc: biomarker?.female_desc,
            units: biomarker?.units?.unit
          })),
        })),
      }));

      const buildProducts = order.buildProducts.map(product => ({
        id: product.id,
        name: product.name,
        testKit: product.testKit,
        biomarkers: product.biomarkers.map(biomarker => ({
          id: biomarker.id,
          name: biomarker.name,
          childrenMaleReferences: biomarker.children_Male_References,
          childrenFemaleReferences: biomarker.children_Female_References,
          childrenMaleOptimal: biomarker.children_Male_Optimal,
          childrenFemaleOptimal: biomarker.children_Female_Optimal,
          adultMaleReferences: biomarker.adult_Male_References,
          adultFemaleReferences: biomarker.adult_Female_References,
          adultMaleOptimal: biomarker.adult_Male_Optimal,
          adultFemaleOptimal: biomarker.adult_Female_Optimal,
          elderMaleReferences: biomarker.elder_Male_References,
          elderFemaleReferences: biomarker.elder_Female_References,
          elderMaleOptimal: biomarker.elder_Male_Optimal,
          elderFemaleOptimal: biomarker.elder_Female_Optimal,
          desc: biomarker?.description,
          male_desc: biomarker?.male_desc,
          female_desc: biomarker?.female_desc,
          units: biomarker?.units?.unit
        })),
      }));

      let user = order.customer

      let age = calculateAge(user.dob)

      const obj = {
        firstName: user.firstName,
        lastName: user.lastName,
        age: age,
        gender: user.gender,
        id: user.id
      }

      return {
        orderId: order.id,
        mainProducts,
        buildProducts,
        user: obj
      };
    });

    return res.status(200).json({ userProducts });

  } catch (err) {
    console.log(err);
    return res.status(500).json({ error: "Internal Server Error", err });
  }
};

const changeStatus = async (req, res) => {
  const { orderId, productId, status, productName, customerId } = req.body;

  if (!orderId || !productId || !status || !productName || !customerId) {
    return res.status(400).send({ message: "Fill all fields" })
  }
  try {
    let updatedRows;

    if (productId >= 5000000) {
      // Change status in BuildProductOrders
      updatedRows = await BuildProductOrders.update(
        { status: status },
        { where: { orderId: orderId, buildProductId: productId } }
      );
    } else {
      // Change status in MainProductOrders
      updatedRows = await MainProductOrders.update(
        { status: status },
        { where: { orderId: orderId, mainProductId: productId } }
      );
    }

    if (updatedRows[0] === 0) {
      // No rows were updated
      return res.status(404).json({ error: "No matching order found for the provided orderId and productId" });
    }

    const check = await orderLogs.create({
      activity: `${productName} status changed to ${status}`,
      orderId: orderId
    })

    const email = await Customer.findOne({ where: { id: customerId }, attributes: ["email"] })

    let message;
    switch (status) {

      case "IN PROGRESS":
        message = `${productName} is now in progress`
        message = `Your test ${productName} is currently underway. Our team is diligently working on it. We'll keep you updated on the progress. Thank you for your cooperation.`
        break;
      case "PENDING":
        // message = `${productName} is pending`
        message = `Your test ${productName} is currently under review. We will notify you as soon as there is an update on its status. Thank you for your patience.`
        break;
      default:
        message = `New product notification`
    }
    await Notification.create({ activity: message, practitionerEmail: email?.email })



    return res.status(200).json({ message: "Status updated successfully" });
  } catch (err) {
    console.error("Error changing status:", err);
    return res.status(500).json({ error: "Internal Server Error", err });
  }
}

const externalReportExisting = async (req, res) => {

  //  CREATING ORDER PART

  // if (req.user.role != 3) {
  //   return res.status(401).send({ message: "Unauthorized" });
  // }

  const t = await db.sequelize.transaction();

  try {
    const { customerId, products, } = req.body;

    if (!customerId || !products) {
      return res.status(400).send({ message: "Pleas select customer and productto add result." })
    }

    const productDetails = await Promise.all(
      products.map(async (product) => {

        const mainProduct = await MainProducts.findByPk(product.id, {
          transaction: t,
        });

        if (!mainProduct || mainProduct.isDeleted) {
          throw new Error(`MainProduct with ID ${product.id} not found`);
        }

        return {
          productType: "MainProduct",
          details: mainProduct,
        };


      })
    );

    const inv = generateInvoiceNumber(customerId)

    const order = await Order.create(
      {
        customerId,
        status: "COMPLETED",
        practitionerView: 1,
        invoiceNumber: inv
      },
      { transaction: t }
    );

    // Associate products with the order
    await Promise.all(
      productDetails.map(async ({ productType, details }) => {
        const mainProductOrder = await order.addMainProducts(details, {
          through: { customerId },
          transaction: t,
        });

      })
    );

    const CustomerDetails = await Customer.findByPk(customerId, {
      transaction: t,
      attributes: ['id', 'firstName', 'lastName', 'email', 'address', 'dob', 'city', 'state', 'gender', 'mobile']
    });


    // ADD RESULT PART


    try {
      const {
        customerId,
        productID,
        collectionDate,
        summary,
        results,
        abnormal,
        desirable,
        productName,
        atRisk,
        practitionerId,
        recommenations
      } = req.body;

      let orderId = order.id;

      // Validate input data
      if (!customerId || !productID || !collectionDate || !summary || !results || !Array.isArray(results) || (abnormal !== 0 && !abnormal) || (desirable !== 0 && !desirable)) {
        await t.rollback();
        return res.status(400).json({ message: "Please verify all result details are included." });
      }

      // Create ProductTest entry
      const productTestModel = MainProductTest;
      const productTest = await productTestModel.create({
        orderId: orderId,
        customerId: customerId,
        mainProductId: productID,
        CollectionDate: collectionDate,
        Summary: summary,
        Abnormal: abnormal,
        Desirable: desirable,
        AtRisk: atRisk,
        practitionerId,
        Recommendations: JSON.stringify(recommenations)
      }, { transaction: t });

      // Create ProductResult entries for each result
      for (const result of results) {
        const { testPanelID, biomarkerID, result: biomarkerResult, finalResultPercentage: resultPerc, optMinPercenatge: optimalMinPerc, optMaxPercentage: optimalMaxPerc, biomarkerName, status } = result;

        // Validate result data
        if (!biomarkerID || biomarkerResult === undefined || !testPanelID) {
          console.log(biomarkerID, biomarkerResult, testPanelID);
          await t.rollback();
          return res.status(400).json({ message: "Please include result for all biomarkers." });
        }


        // Determine the result model (MainProductResult or BuildProductResult)
        const productResultModel = MainProductResult;

        const resultData = {
          MainProductTestID: productTest.id,
          OrderID: orderId,
          ProductID: productID,
          TestPanelID: testPanelID,
          BiomarkerID: biomarkerID,
          Result: biomarkerResult,
          optimalMaxPerc,
          optimalMinPerc,
          resultPerc,
          biomarkerName,
          customerId: customerId,
          status
        };


        await productResultModel.create(resultData, { transaction: t });
      }

      // await MainProductOrders.update({ status: 'DELIVERED' }, { where: { orderId: orderId, mainProductId: productID } });
      // console.log("six")

    } catch (error) {
      console.error("add result error", error);
      await t.rollback();
      return res.status(500).json({ error: "Internal Server Error", error });
    }

    await t.commit(); // Commit the transaction
    res.status(200).json({ message: "External result added successfully.", invoiceNumber: inv });
  } catch (error) {

    console.log('add Order Catch', error);

    await t.rollback(); // Rollback the transaction in case of an error
    res.status(500).json({ error: "Internal Server Error", error });
  }
}

const externalReportNew = async (req, res) => {
  const t = await db.sequelize.transaction();
  let {
    firstName,
    lastName,
    email,
    gender,
    dob,
    state,
    city,
    address,
    zip,
    phone,
    products,
    collectionDate,
    summary,
    results,
    abnormal,
    desirable,
    productName,
    atRisk,
    practitionerId
  } = req.body;

  password = generateRandomPassword(8);

  // Validate customer data
  if (!firstName || !lastName || !password || !email || !phone || !gender || !state || !city || !zip || !address || !dob || !collectionDate || !summary || !results || !Array.isArray(results) || (abnormal !== 0 && !abnormal) || (desirable !== 0 && !desirable)) {
    console.log("HERE ", firstName, lastName, password, email, phone, gender)
    await t.rollback();
    return res.status(400).json({ error: "Invalid input data" });
  }

   // Check if the email already exists
   const existingCustomer = await Customer.findOne({ where: { email } });
   if (existingCustomer) {
     await t.rollback();
     return res.status(400).json({ error: "Email already exists." });
   }

  await sendPasswordToNewCustomer(firstName, lastName, email, password);

  const customer = await Customer.create({
    firstName,
    lastName,
    email,
    password: await hashPassword(password),
    gender,
    dob,
    state,
    city,
    address,
    zip,
    mobile: phone,
    roleId: 3,
    isVerified: true,
    isDeleted: false
  }, { transaction: t });


  let customerId;
  // CREATING ORDER PART
  try {
    customerId = customer.id;
    const { products } = req.body;
    const productId = products[0].id
    console.log("\n\n\n\n\nproductsproducts[0].id",products[0].id);
    if (!products) {
      return res.status(400).send({ message: "Please select customer and product to add result." })
    }
    // Retrieve product details using the product ID
    const mainProduct = await MainProducts.findByPk(productId, {
      transaction: t,
    });
    if (!mainProduct || mainProduct.isDeleted) {
      throw new Error(`MainProduct with ID ${products} not found`);
    }
    const inv = generateInvoiceNumber(customerId)

    const order = await Order.create(
      {
        customerId,
        status: "COMPLETED",
        practitionerView: 1,
        invoiceNumber: inv
      },
      { transaction: t }
    );

    // Associate product with the order
    const mainProductOrder = await order.addMainProducts(mainProduct, {
      through: { customerId },
      transaction: t,
    });

    const CustomerDetails = await Customer.findByPk(customerId, {
      transaction: t,
      attributes: ['id', 'firstName', 'lastName', 'email', 'address', 'dob', 'city', 'state', 'gender', 'mobile']
    });

    // ADD RESULT PART
    try {
      const {
        collectionDate,
        summary,
        results,
        abnormal,
        desirable,
        productName,
        atRisk,
        recommenations
      } = req.body;
      // const productID = req.body.products;

      let orderId = order.id;

      // Validate input data
      if (!productId || !collectionDate || !summary || !results || !Array.isArray(results) || (abnormal !== 0 && !abnormal) || (desirable !== 0 && !desirable)) {
        console.log("CHECK IN IN IN", productId, collectionDate, summary, results, abnormal, desirable)
        await t.rollback();
        return res.status(400).json({ message: "Please verify all result details are included." });
      }

      // Create ProductTest entry
      const productTestModel = MainProductTest;
      const productTest = await productTestModel.create({
        orderId: orderId,
        customerId: customerId,
        mainProductId: productId,
        CollectionDate: collectionDate,
        Summary: summary,
        Abnormal: abnormal,
        Desirable: desirable,
        AtRisk: atRisk,
        practitionerId,
        TestRecommendation: JSON.stringify(recommenations)
      }, { transaction: t });

      // Create ProductResult entries for each result
      for (const result of results) {
        const { testPanelID, biomarkerID, result: biomarkerResult, finalResultPercentage: resultPerc, optMinPercenatge: optimalMinPerc, optMaxPercentage: optimalMaxPerc, biomarkerName, status } = result;

        // Validate result data
        if (!biomarkerID || biomarkerResult === undefined || !testPanelID) {
          console.log(biomarkerID, biomarkerResult, testPanelID);
          await t.rollback();
          return res.status(400).json({ message: "Please include result for all biomarkers." });
        }

        // Determine the result model (MainProductResult or BuildProductResult)
        const productResultModel = MainProductResult;

        const resultData = {
          MainProductTestID: productTest.id,
          OrderID: orderId,
          ProductID: productId,
          TestPanelID: testPanelID,
          BiomarkerID: biomarkerID,
          Result: biomarkerResult,
          optimalMaxPerc,
          optimalMinPerc,
          resultPerc,
          biomarkerName,
          customerId: customerId,
          status
        };

        await productResultModel.create(resultData, { transaction: t });
      }

    } catch (error) {
      console.error("add result error", error);
      await t.rollback();
      return res.status(500).json({ error: "Internal Server Error", error });
    }

    await t.commit(); // Commit the transaction
    res.status(200).json({ message: "External result added successfully for new customer.", invoiceNumber: inv });
  } catch (error) {
    console.log('add Order Catch', error);
    await t.rollback(); // Rollback the transaction in case of an error
    res.status(500).json({ error: "Internal Server Error", error });
  }
}



module.exports = { externalReportNew, externalReportExisting, createBiomarkersArray, checkOrder, addOrder, getAllOrders, getOrderById, getLatestOrders, getTests, paymentIntent, changeStatus, TRialForPDF };