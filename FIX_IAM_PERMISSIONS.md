# Fix IAM Permissions for S3 Upload

## Problem
The IAM user `Innovex` (ARN: `arn:aws:iam::050381225925:user/Innovex`) doesn't have permission to upload files to S3 bucket `innovex-engagements-media`.

## Solution: Add IAM Policy to User

### Step 1: Navigate to IAM User
1. Log in to [AWS Console](https://console.aws.amazon.com/)
2. Go to **IAM** service
3. Click **Users** in the left sidebar
4. Search for and click on the user **`Innovex`**

### Step 2: Attach S3 Policy
1. In the user details page, click on the **Permissions** tab
2. Click **Add permissions** → **Attach policies directly**
3. You have two options:

#### Option A: Use Existing Policy (if you created one)
- Search for your S3 policy (e.g., `InnovexS3AccessPolicy`)
- Check the box next to it
- Click **Next** → **Add permissions**

#### Option B: Create New Inline Policy
1. Click **Add permissions** → **Create inline policy**
2. Click on the **JSON** tab
3. Paste the following policy (replace `innovex-engagements-media` with your actual bucket name if different):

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
            "Resource": "arn:aws:s3:::innovex-engagements-media/*"
        },
        {
            "Effect": "Allow",
            "Action": [
                "s3:ListBucket"
            ],
            "Resource": "arn:aws:s3:::innovex-engagements-media"
        }
    ]
}
```

4. Click **Next**
5. Give it a name like `S3EngagementsMediaAccess`
6. Click **Create policy**

### Step 3: Verify Permissions
After attaching the policy, verify it shows up in the user's permissions list.

### Step 4: Test Upload
Try uploading a photo again. The upload should now work.

## Required Permissions Explained

- **`s3:PutObject`** - Allows uploading files to S3 (required for photo/video uploads)
- **`s3:GetObject`** - Allows reading files from S3 (useful for verification)
- **`s3:DeleteObject`** - Allows deleting files from S3 (for cleanup when engagements are deleted)
- **`s3:PutObjectAcl`** - Allows setting ACLs on objects (may be needed for some buckets)
- **`s3:ListBucket`** - Allows listing objects in the bucket (helpful for debugging)

## Important Notes

1. **Resource ARN Format**: 
   - For objects: `arn:aws:s3:::BUCKET_NAME/*` (note the `/*` at the end)
   - For bucket: `arn:aws:s3:::BUCKET_NAME` (no `/*`)

2. **If you still get errors**, check:
   - The bucket name matches exactly: `innovex-engagements-media`
   - The policy was saved successfully
   - The IAM user's access keys haven't changed (if they did, update them in your environment variables)

3. **Security Best Practice**: 
   - Only grant permissions to the specific bucket needed
   - Don't use `s3:*` unless absolutely necessary
   - Regularly review and rotate access keys

## Troubleshooting

If you still see permission errors after adding the policy:

1. **Wait a few seconds** - IAM policy changes can take a moment to propagate
2. **Check the exact bucket name** - Verify in S3 console that the bucket name is exactly `innovex-engagements-media`
3. **Verify the ARN** - Make sure the resource ARN in the policy matches your bucket
4. **Check for conflicting policies** - Look for any Deny policies that might override the Allow
5. **Test with AWS CLI** (if installed):
   ```bash
   aws s3 cp test.txt s3://innovex-engagements-media/test.txt --profile your-profile
   ```

