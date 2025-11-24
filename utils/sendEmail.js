import nodemailer from 'nodemailer'

export const sendEmail=async option=>{
    //creeate transporter
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
    
        transporter.verify((err, success) => {
    if (err) {
        console.log('Error:', err);
    } else {
        console.log('Server is ready to send email');
    }
    });

    //define email options
    const mailOptions={
        from: 'ahmedelzahaby <test@mailtrap.io>',
        to:option.email,
        subject:option.subject,
        text:option.message  
        }

        //actually send the email
        await transporter.sendMail(mailOptions)
}


