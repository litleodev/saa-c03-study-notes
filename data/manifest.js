// Danh mục và thứ tự hiển thị. Thêm service: tạo data/services/<id>.js rồi thêm id vào category phù hợp ở đây.
SAA.add("manifest", {
  "categories": [
    {"name": "Compute", "services": ["ec2", "asg", "lambda", "containers", "beanstalk"]},
    {"name": "Storage", "services": ["s3", "s3-classes", "ebs", "efs-fsx", "hybrid-storage"]},
    {
      "name": "Database",
      "services": ["rds", "aurora", "dynamodb", "elasticache", "analytics", "purpose-built-db"]
    },
    {
      "name": "Networking",
      "services": ["vpc", "hybrid-network", "elb", "route53", "cloudfront", "apigw"]
    },
    {"name": "Security", "services": ["iam", "kms", "security-services", "cognito"]},
    {
      "name": "Integration",
      "services": ["sqs", "sns-eventbridge", "kinesis", "step-functions", "amazon-mq"]
    },
    {
      "name": "Monitoring & Management",
      "services": ["cloudwatch", "xray", "cloudtrail-config", "governance"]
    },
    {"name": "Front-end & Mobile", "services": ["amplify"]},
    {"name": "Migration", "services": ["migration"]},
    {"name": "AI/ML", "services": ["ai-ml"]},
    {"name": "Khái niệm", "services": ["global-infra", "dr", "cost"]}
  ]
});
