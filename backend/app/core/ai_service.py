import openai
from ..models.schemas import GenerateRequest, GenerateResponse


class AIService:
    """Service for handling AI generation requests."""
    
    def __init__(self, api_key: str):
        """
        Initialize the AI service with OpenAI API key.
        
        Args:
            api_key (str): OpenAI API key
        """
        openai.api_key = api_key
    
    async def generate_response(self, request: GenerateRequest) -> GenerateResponse:
        """
        Generate AI response for the given query.
        
        Args:
            request (GenerateRequest): The generation request containing the query
            
        Returns:
            GenerateResponse: The AI-generated response
            
        Raises:
            Exception: If there's an error during generation
        """
        try:
            # Call OpenAI API
            response = await openai.ChatCompletion.acreate(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "user", "content": request.query}
                ],
                max_tokens=1000,
                temperature=0.7
            )
            
            # Extract the generated text
            generated_text = response.choices[0].message.content
            
            return GenerateResponse(response=generated_text)
            
        except Exception as e:
            # Re-raise the exception to be handled by the router
            raise e