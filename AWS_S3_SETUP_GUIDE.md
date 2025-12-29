# AWS S3 Setup Guide for Engagement Media Storage

This guide will walk you through setting up AWS S3 bucket for storing engagement photos and videos.

## Prerequisites

- An AWS account
- Access to AWS Console

## Step 1: Create an S3 Bucket

1. Log in to the [AWS Console](https://console.aws.amazon.com/)
2. Navigate to **S3** service
3. Click **Create bucket**
4. Configure the bucket:
   - **Bucket name**: Choose a unique name (e.g., `innovex-engagements-media`)
   - **AWS Region**: Select your preferred region (e.g., `us-east-1`)
   - **Object Ownership**: Select **ACLs enabled**
   - **Block Public Access settings**: 
     - **Uncheck** "Block all public access" (we need public read access for media files)
     - Acknowledge the warning
   - Click **Create bucket**

## Step 2: Configure Bucket Permissions

1. Click on your newly created bucket
2. Go to the **Permissions** tab
3. Under **Bucket policy**, click **Edit** and add the following policy:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
        }
    ]
}
```

Replace `YOUR_BUCKET_NAME` with your actual bucket name.

4. Click **Save changes**

## Step 3: Create IAM User for Application Access

1. Navigate to **IAM** service in AWS Console
2. Click **Users** in the left sidebar
3. Click **Create user**
4. Enter a username (e.g., `innovex-s3-user`)
5. Click **Next**
6. Under **Set permissions**, select **Attach policies directly**
7. Click **Create policy**
8. Select **JSON** tab and paste:

```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Effect": "Allow",
            "Action": [
                "s3:PutObject",
                "s3:GetObject",
                "s3:DeleteObject",
                "s3:PutObjectAcl"
            ],
            "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME/*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:ListBucket"
            ],
            "Resource": "arn:aws:s3:::YOUR_BUCKET_NAME"
        }
    ]
}
```

Replace `YOUR_BUCKET_NAME` with your actual bucket name.

9. Click **Next**, give the policy a name (e.g., `InnovexS3AccessPolicy`), and click **Create policy**
10. Go back to the user creation page, refresh, and select the policy you just created
11. Click **Next** and then **Create user**

## Step 4: Create Access Keys

1. Click on the user you just created
2. Go to the **Security credentials** tab
3. Scroll down to **Access keys**
4. Click **Create access key**
5. Select **Application running outside AWS**
6. Click **Next**, add a description (optional), and click **Create access key**
7. **IMPORTANT**: Copy both the **Access key ID** and **Secret access key** immediately. You won't be able to see the secret key again.

## Step 5: Set Up CloudFront Distribution (Optional but Recommended)

CloudFront provides faster content delivery and better performance globally.

1. Navigate to **CloudFront** service in AWS Console
2. Click **Create distribution**
3. Configure the distribution:
   - **Origin domain**: Select your S3 bucket from the dropdown (or enter bucket endpoint manually)
   - **Name**: Auto-filled or enter a custom name
   - **Origin access**: Select **Public** (since bucket allows public access)
   - **Viewer protocol policy**: Select **Redirect HTTP to HTTPS** (recommended for security)
   - **Allowed HTTP methods**: Select **GET, HEAD, OPTIONS** (or GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE if you need to update files)
   - **Cache policy**: Select **CachingOptimized** (recommended) or create custom policy with:
     - Cache-Control headers respected
     - 1 year default TTL
     - 31536000 max TTL
   - **Price class**: 
     - **Use all edge locations** - Best performance globally (higher cost)
     - **Use only North America and Europe** - Good balance (default)
     - **Use only North America** - Lowest cost
   - **Compress objects automatically**: **Yes** (recommended for better performance)
   - Click **Create distribution**

4. Wait for distribution to deploy (takes 5-15 minutes)
5. Once deployed (Status shows "Deployed"), copy the **Distribution domain name** (e.g., `d1234567890.cloudfront.net`)

**Pro Tip**: You can also use a custom domain with CloudFront for a branded URL (e.g., `media.yourdomain.com`). This requires additional SSL certificate setup via AWS Certificate Manager.

## Step 6: Configure Environment Variables

Add the following environment variables to your backend `.env` file or deployment environment:

```env
AWS_ACCESS_KEY_ID=your_access_key_id_here
AWS_SECRET_ACCESS_KEY=your_secret_access_key_here
AWS_REGION=us-east-1
AWS_S3_BUCKET_NAME=your_bucket_name_here
AWS_CLOUDFRONT_DOMAIN=d1234567890.cloudfront.net
```

**Note**: If you don't set `AWS_CLOUDFRONT_DOMAIN`, the system will use direct S3 URLs. CloudFront is optional but recommended for better performance.

### For Local Development:
Add these to your `backend/.env` or `backend/.env.local` file.

### For Production (Render.com):
1. Go to your Render dashboard
2. Select your backend service
3. Go to **Environment** tab
4. Add each variable:
   - `AWS_ACCESS_KEY_ID`
   - `AWS_SECRET_ACCESS_KEY`
   - `AWS_REGION`
   - `AWS_S3_BUCKET_NAME`
   - `AWS_CLOUDFRONT_DOMAIN` (optional but recommended)

## Step 7: Install Dependencies

The backend dependencies have already been updated. Install them:

```bash
cd backend
pip install -r requirements.txt
```

## Step 8: Test the Setup

1. Start your backend server
2. Try creating a new engagement with photos/videos
3. Check your S3 bucket - you should see files in the `engagements/photos/` and `engagements/videos/` folders

## File Structure in S3

Files will be organized as follows:
```
your-bucket-name/
├── engagements/
│   ├── photos/
│   │   ├── uuid1.jpg
│   │   ├── uuid2.png
│   │   └── ...
│   └── videos/
│       ├── uuid1.mp4
│       ├── uuid2.mov
│       └── ...
```

## Security Best Practices

1. **Never commit access keys to version control**
2. **Use IAM roles instead of access keys** when running on AWS (EC2, Lambda, etc.)
3. **Rotate access keys regularly** (every 90 days recommended)
4. **Limit IAM policy permissions** to only what's needed
5. **Enable S3 bucket versioning** for important data
6. **Use CloudFront** for better performance, security, and HTTPS
7. **Configure CloudFront Origin Shield** for additional caching (optional, for high traffic)
8. **Set up CloudFront cache invalidation** workflow if you need to update files frequently

## Troubleshooting

### Error: "S3 service not configured"
- Check that all environment variables are set correctly
- Verify the access keys are valid
- Ensure the bucket name matches exactly

### Error: "Access Denied"
- Verify the IAM policy includes the necessary permissions
- Check that the bucket policy allows public read access
- Ensure ACLs are enabled on the bucket

### Files not appearing in bucket
- Check CloudWatch logs for detailed error messages
- Verify the bucket name and region are correct
- Ensure the IAM user has `PutObject` permission

## CloudFront Benefits

1. **Faster Loading**: Content delivered from edge locations closest to users
2. **Reduced Latency**: Lower latency for global users
3. **DDoS Protection**: Built-in DDoS mitigation
4. **HTTPS**: Automatic SSL/TLS encryption
5. **Caching**: Intelligent caching reduces S3 requests and costs

## Cost Considerations

**S3 pricing includes:**
- **Storage**: ~$0.023 per GB/month (varies by region)
- **PUT requests**: ~$0.005 per 1,000 requests
- **GET requests**: ~$0.0004 per 1,000 requests
- **Data transfer**: Free for first 100 GB/month, then ~$0.09 per GB

**CloudFront pricing includes:**
- **Data transfer out**: ~$0.085 per GB (first 10 TB/month)
- **HTTP/HTTPS requests**: ~$0.0075 per 10,000 requests
- **Cache hit ratio**: Higher cache hits = lower S3 costs

**Total estimated cost**: For typical usage with CloudFront, expect costs to be minimal (< $15-20/month for moderate usage). CloudFront often reduces overall costs due to caching.

## Support

If you encounter issues:
1. Check AWS CloudWatch logs
2. Verify all environment variables are set
3. Test S3 access using AWS CLI:
   ```bash
   aws s3 ls s3://your-bucket-name/ --profile your-profile
   ```

